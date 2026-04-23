"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  CheckCircle2,
  XCircle,
  Loader2,
  ArrowLeft,
  Eye,
  EyeOff,
} from "lucide-react";
import { omConfigSchema, type OMConfigInput } from "@/lib/validations";
import Link from "next/link";

export default function OpenMetadataSettingsPage() {
  const qc = useQueryClient();
  const [showToken, setShowToken] = useState(false);
  const [testResult, setTestResult] = useState<{
    healthy: boolean;
    version?: string;
    error?: string;
  } | null>(null);
  const [testing, setTesting] = useState(false);

  const { data } = useQuery<{
    config: {
      serverUrl: string;
      authType: string;
      isVerified: boolean;
      lastTestedAt?: string;
    } | null;
  }>({
    queryKey: ["om-config"],
    queryFn: () =>
      fetch("/api/workspace/openmetadata").then((r) => r.json()),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<OMConfigInput>({
    resolver: zodResolver(omConfigSchema),
    defaultValues: {
      serverUrl: "",
      authType: "PAT",
      token: "",
    },
  });

  useEffect(() => {
    if (data?.config) {
      reset({
        serverUrl: data.config.serverUrl,
        authType: data.config.authType as "PAT" | "OAuth",
        token: "",
      });
    }
  }, [data?.config]);

  const saveMutation = useMutation({
    mutationFn: (formData: OMConfigInput) =>
      fetch("/api/workspace/openmetadata", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      }).then((r) => r.json()),
    onSuccess: () => {
      toast.success("Configuration saved");
      qc.invalidateQueries({ queryKey: ["om-config"] });
    },
    onError: () => toast.error("Failed to save configuration"),
  });

  async function testConnection() {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch("/api/workspace/openmetadata/test", {
        method: "POST",
      });
      const result = await res.json();
      setTestResult(result);
      qc.invalidateQueries({ queryKey: ["om-config"] });
    } catch {
      setTestResult({ healthy: false, error: "Network error" });
    } finally {
      setTesting(false);
    }
  }

  const inputCls =
    "w-full px-3 py-2.5 bg-[#0f0f10] border border-[#2e2e38] rounded-lg text-sm text-[#f4f4f5] placeholder-[#6b6b7b] focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30";
  const labelCls = "block text-sm font-medium text-[#a1a1aa] mb-1.5";

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/settings"
          className="p-2 hover:bg-[#1a1a1e] rounded-lg transition-colors"
        >
          <ArrowLeft className="w-4 h-4 text-[#a1a1aa]" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-[#f4f4f5]">
            OpenMetadata Server
          </h1>
          <p className="text-sm text-[#a1a1aa] mt-1">
            Connect IngestionHub to your OpenMetadata instance
          </p>
        </div>
      </div>

      {/* Status banner */}
      {data?.config && (
        <div
          className={`flex items-center gap-3 px-4 py-3 rounded-xl border ${
            data.config.isVerified
              ? "bg-green-500/10 border-green-500/20"
              : "bg-yellow-500/10 border-yellow-500/20"
          }`}
        >
          {data.config.isVerified ? (
            <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0" />
          ) : (
            <XCircle className="w-5 h-5 text-yellow-400 flex-shrink-0" />
          )}
          <div>
            <div
              className={`text-sm font-medium ${
                data.config.isVerified ? "text-green-400" : "text-yellow-400"
              }`}
            >
              {data.config.isVerified ? "Connected" : "Not verified"}
            </div>
            <div className="text-xs text-[#a1a1aa]">
              {data.config.serverUrl}
            </div>
          </div>
        </div>
      )}

      {/* Form */}
      <form
        onSubmit={handleSubmit((d) => saveMutation.mutate(d))}
        className="bg-[#1a1a1e] border border-[#2e2e38] rounded-xl p-6 space-y-5"
      >
        <div>
          <label className={labelCls}>Server URL</label>
          <input
            {...register("serverUrl")}
            placeholder="http://localhost:8585"
            className={inputCls}
          />
          {errors.serverUrl && (
            <p className="text-xs text-red-400 mt-1">{errors.serverUrl.message}</p>
          )}
        </div>

        <div>
          <label className={labelCls}>Auth Type</label>
          <select {...register("authType")} className={inputCls}>
            <option value="PAT">Personal Access Token (PAT)</option>
            <option value="OAuth">OAuth</option>
          </select>
        </div>

        <div>
          <label className={labelCls}>Token</label>
          <div className="relative">
            <input
              {...register("token")}
              type={showToken ? "text" : "password"}
              placeholder="Enter your PAT or OAuth token"
              className={`${inputCls} pr-10`}
            />
            <button
              type="button"
              onClick={() => setShowToken(!showToken)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#a1a1aa] hover:text-[#f4f4f5]"
            >
              {showToken ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
          {errors.token && (
            <p className="text-xs text-red-400 mt-1">{errors.token.message}</p>
          )}
        </div>

        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={saveMutation.isPending}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
          >
            {saveMutation.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : null}
            Save Configuration
          </button>

          <button
            type="button"
            onClick={testConnection}
            disabled={testing || !data?.config}
            className="flex items-center gap-2 px-4 py-2 bg-[#2e2e38] hover:bg-[#3a3a45] text-[#f4f4f5] rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
          >
            {testing ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : testResult?.healthy ? (
              <CheckCircle2 className="w-4 h-4 text-green-400" />
            ) : testResult !== null ? (
              <XCircle className="w-4 h-4 text-red-400" />
            ) : null}
            Test Connection
          </button>
        </div>

        {testResult && (
          <div
            className={`px-4 py-3 rounded-lg text-sm ${
              testResult.healthy
                ? "bg-green-500/10 border border-green-500/20 text-green-400"
                : "bg-red-500/10 border border-red-500/20 text-red-400"
            }`}
          >
            {testResult.healthy
              ? `✓ Connected successfully${testResult.version ? ` — OM v${testResult.version}` : ""}`
              : `✗ ${testResult.error || "Connection failed"}`}
          </div>
        )}
      </form>
    </div>
  );
}
