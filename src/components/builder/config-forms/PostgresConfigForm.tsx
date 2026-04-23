"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useBuilderStore } from "@/store/builderStore";
import { postgresConfigSchema, type PostgresConfigInput } from "@/lib/validations";
import { useState } from "react";
import { CheckCircle2, XCircle, Loader2, Eye, EyeOff } from "lucide-react";

export function PostgresConfigForm({ nodeId }: { nodeId: string }) {
  const { nodes, updateNodeData } = useBuilderStore();
  const node = nodes.find((n) => n.id === nodeId);
  const config = ((node?.data as unknown) as { config?: PostgresConfigInput })?.config || {};

  const [showPassword, setShowPassword] = useState(false);
  const [testStatus, setTestStatus] = useState<
    "idle" | "testing" | "success" | "failed"
  >("idle");
  const [testMessage, setTestMessage] = useState("");

  const { register, handleSubmit, getValues, formState: { errors } } =
    useForm<PostgresConfigInput>({
      resolver: zodResolver(postgresConfigSchema),
      defaultValues: {
        host: (config as Record<string, unknown>).host as string || "localhost",
        port: (config as Record<string, unknown>).port as number || 5432,
        database: (config as Record<string, unknown>).database as string || "",
        username: (config as Record<string, unknown>).username as string || "",
        password: (config as Record<string, unknown>).password as string || "",
        ssl: (config as Record<string, unknown>).ssl as boolean || false,
        schema: (config as Record<string, unknown>).schema as string || "public",
      },
    });

  function onSubmit(data: PostgresConfigInput) {
    updateNodeData(nodeId, { config: data });
  }

  async function testConnection() {
    const values = getValues();
    setTestStatus("testing");
    try {
      const res = await fetch(`/api/pipelines/placeholder/test-connection`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sourceType: "postgres", config: values }),
      });
      const result = await res.json();
      setTestStatus(result.success ? "success" : "failed");
      setTestMessage(result.message || result.error || "");
      updateNodeData(nodeId, {
        connectionStatus: result.success ? "success" : "failed",
        config: values,
      });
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
        PostgreSQL Connection
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div className="col-span-2">
          <label className={labelCls}>Host</label>
          <input {...register("host")} placeholder="localhost" className={inputCls} />
          {errors.host && <p className={errorCls}>{errors.host.message}</p>}
        </div>
        <div>
          <label className={labelCls}>Port</label>
          <input {...register("port", { valueAsNumber: true })} type="number" placeholder="5432" className={inputCls} />
        </div>
      </div>

      <div>
        <label className={labelCls}>Database</label>
        <input {...register("database")} placeholder="mydb" className={inputCls} />
        {errors.database && <p className={errorCls}>{errors.database.message}</p>}
      </div>

      <div>
        <label className={labelCls}>Schema</label>
        <input {...register("schema")} placeholder="public" className={inputCls} />
      </div>

      <div>
        <label className={labelCls}>Username</label>
        <input {...register("username")} placeholder="postgres" className={inputCls} />
        {errors.username && <p className={errorCls}>{errors.username.message}</p>}
      </div>

      <div>
        <label className={labelCls}>Password</label>
        <div className="relative">
          <input
            {...register("password")}
            type={showPassword ? "text" : "password"}
            placeholder="••••••••"
            className={`${inputCls} pr-10`}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#a1a1aa] hover:text-[#f4f4f5]"
          >
            {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          </button>
        </div>
        {errors.password && <p className={errorCls}>{errors.password.message}</p>}
      </div>

      <div className="flex items-center gap-2">
        <input
          {...register("ssl")}
          type="checkbox"
          id="ssl"
          className="rounded border-[#2e2e38] bg-[#0f0f10] text-indigo-600"
        />
        <label htmlFor="ssl" className="text-xs text-[#a1a1aa]">
          Use SSL
        </label>
      </div>

      {/* Test Connection */}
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
          {testStatus === "testing" ? "Testing..." : "Test Connection"}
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
