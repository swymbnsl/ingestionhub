"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { CheckCircle2, XCircle, Loader2, Server, Eye, EyeOff } from "lucide-react";
import { omConfigSchema, type OMConfigInput } from "@/lib/validations";
import { useState } from "react";
import Link from "next/link";

export default function SettingsPage() {
  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#f4f4f5]">Settings</h1>
        <p className="text-sm text-[#a1a1aa] mt-1">Workspace configuration</p>
      </div>

      <div className="grid gap-4">
        <Link
          href="/settings/openmetadata"
          className="bg-[#1a1a1e] border border-[#2e2e38] hover:border-[#3a3a45] rounded-xl p-5 flex items-center gap-4 transition-colors group"
        >
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
            <Server className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <div className="text-sm font-semibold text-[#f4f4f5] group-hover:text-indigo-300 transition-colors">
              OpenMetadata Server
            </div>
            <div className="text-xs text-[#a1a1aa] mt-0.5">
              Configure your OpenMetadata server connection and authentication
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
}
