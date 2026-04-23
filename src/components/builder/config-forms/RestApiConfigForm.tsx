"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useBuilderStore } from "@/store/builderStore";
import { restApiConfigSchema, type RestApiConfigInput } from "@/lib/validations";
import { useState } from "react";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";

export function RestApiConfigForm({ nodeId }: { nodeId: string }) {
  const { nodes, updateNodeData } = useBuilderStore();
  const node = nodes.find((n) => n.id === nodeId);
  const config = ((node?.data as unknown) as { config?: RestApiConfigInput })?.config || {};

  const [testStatus, setTestStatus] = useState<
    "idle" | "testing" | "success" | "failed"
  >("idle");
  const [testMessage, setTestMessage] = useState("");

  const { register, watch, handleSubmit, getValues, formState: { errors } } =
    useForm<RestApiConfigInput>({
      resolver: zodResolver(restApiConfigSchema),
      defaultValues: {
        baseUrl: (config as Record<string, unknown>).baseUrl as string || "",
        authType: (config as Record<string, unknown>).authType as RestApiConfigInput["authType"] || "None",
        token: (config as Record<string, unknown>).token as string || "",
        dataPath: (config as Record<string, unknown>).dataPath as string || "$",
        paginationType: (config as Record<string, unknown>).paginationType as RestApiConfigInput["paginationType"] || "None",
      },
    });

  const authType = watch("authType");

  function onSubmit(data: RestApiConfigInput) {
    updateNodeData(nodeId, { config: data });
  }

  async function testConnection() {
    const values = getValues();
    setTestStatus("testing");
    try {
      const res = await fetch(`/api/pipelines/placeholder/test-connection`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sourceType: "rest-api", config: values }),
      });
      const result = await res.json();
      setTestStatus(result.success ? "success" : "failed");
      setTestMessage(result.message || result.error || "");
    } catch {
      setTestStatus("failed");
      setTestMessage("Connection error");
    }
  }

  const inputCls =
    "w-full px-3 py-2 bg-[#0f0f10] border border-[#2e2e38] rounded-lg text-sm text-[#f4f4f5] placeholder-[#6b6b7b] focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30";
  const labelCls = "block text-xs font-medium text-[#a1a1aa] mb-1";
  const errorCls = "text-xs text-red-400 mt-1";

  return (
    <form onChange={handleSubmit(onSubmit, () => {})} className="space-y-4">
      <div className="text-xs font-semibold text-[#a1a1aa] uppercase tracking-wider mb-3">
        REST API Connection
      </div>

      <div>
        <label className={labelCls}>Base URL</label>
        <input
          {...register("baseUrl")}
          placeholder="https://api.example.com/data"
          className={inputCls}
        />
        {errors.baseUrl && <p className={errorCls}>{errors.baseUrl.message}</p>}
      </div>

      <div>
        <label className={labelCls}>Auth Type</label>
        <select {...register("authType")} className={inputCls}>
          <option value="None">None</option>
          <option value="Bearer">Bearer Token</option>
          <option value="Basic">Basic Auth</option>
          <option value="ApiKey">API Key</option>
        </select>
      </div>

      {authType === "Bearer" && (
        <div>
          <label className={labelCls}>Bearer Token</label>
          <input
            {...register("token")}
            type="password"
            placeholder="your-token"
            className={inputCls}
          />
        </div>
      )}

      {authType === "ApiKey" && (
        <>
          <div>
            <label className={labelCls}>API Key Header</label>
            <input
              {...register("apiKeyHeader")}
              placeholder="X-API-Key"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>API Key Value</label>
            <input
              {...register("apiKey")}
              type="password"
              placeholder="your-api-key"
              className={inputCls}
            />
          </div>
        </>
      )}

      <div>
        <label className={labelCls}>JSON Data Path</label>
        <input
          {...register("dataPath")}
          placeholder="$"
          className={inputCls}
        />
        <p className="text-[10px] text-[#6b6b7b] mt-1">
          JSONPath to the array of records (e.g., $.data.items)
        </p>
      </div>

      <div>
        <label className={labelCls}>Pagination</label>
        <select {...register("paginationType")} className={inputCls}>
          <option value="None">None</option>
          <option value="Page">Page-based</option>
          <option value="Cursor">Cursor-based</option>
          <option value="Offset">Offset-based</option>
        </select>
      </div>

      <div className="pt-2 border-t border-[#2e2e38]">
        <button
          type="button"
          onClick={testConnection}
          disabled={testStatus === "testing"}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-[#2e2e38] hover:bg-[#3a3a45] rounded-lg text-sm font-medium text-[#f4f4f5] transition-colors disabled:opacity-50"
        >
          {testStatus === "testing" ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : testStatus === "success" ? (
            <CheckCircle2 className="w-4 h-4 text-green-400" />
          ) : testStatus === "failed" ? (
            <XCircle className="w-4 h-4 text-red-400" />
          ) : null}
          Test Connection
        </button>
        {testMessage && (
          <p
            className={`text-xs mt-2 text-center ${
              testStatus === "success" ? "text-green-400" : "text-red-400"
            }`}
          >
            {testMessage}
          </p>
        )}
      </div>
    </form>
  );
}
