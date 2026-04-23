"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

const sources = [
  {
    type: "postgres",
    label: "PostgreSQL",
    description: "Ingest table metadata from a Postgres database",
    icon: "🐘",
    color: "hover:border-blue-500/50",
    ready: true,
  },
  {
    type: "rest-api",
    label: "REST API",
    description: "Connect any REST endpoint as a metadata source",
    icon: "🌐",
    color: "hover:border-purple-500/50",
    ready: true,
  },
  {
    type: "mysql",
    label: "MySQL",
    description: "Ingest table metadata from a MySQL database",
    icon: "🐬",
    color: "hover:border-orange-500/50",
    ready: false,
  },
  {
    type: "mongodb",
    label: "MongoDB",
    description: "Ingest collection schema from MongoDB",
    icon: "🍃",
    color: "hover:border-green-500/50",
    ready: false,
  },
  {
    type: "s3",
    label: "Amazon S3",
    description: "Ingest file metadata from S3 buckets",
    icon: "☁️",
    color: "hover:border-yellow-500/50",
    ready: false,
  },
  {
    type: "google-sheets",
    label: "Google Sheets",
    description: "Connect Google Sheets as a data source",
    icon: "📊",
    color: "hover:border-green-500/50",
    ready: false,
  },
  {
    type: "airtable",
    label: "Airtable",
    description: "Connect Airtable bases as metadata sources",
    icon: "🗃️",
    color: "hover:border-yellow-500/50",
    ready: false,
  },
  {
    type: "notion",
    label: "Notion",
    description: "Connect Notion databases as metadata sources",
    icon: "📝",
    color: "hover:border-gray-500/50",
    ready: false,
  },
];

export default function NewPipelinePage() {
  const router = useRouter();

  const createMutation = useMutation({
    mutationFn: ({ sourceType }: { sourceType: string }) =>
      fetch("/api/pipelines", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: `New ${sources.find((s) => s.type === sourceType)?.label} Pipeline`,
          sourceType,
          omEntityType: "Table",
        }),
      }).then((r) => r.json()),
    onSuccess: (data) => {
      if (data.pipeline?.id) {
        router.push(`/builder/${data.pipeline.id}`);
      } else {
        toast.error("Failed to create pipeline");
      }
    },
    onError: () => toast.error("Failed to create pipeline"),
  });

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/pipelines"
          className="p-2 hover:bg-[#1a1a1e] rounded-lg transition-colors"
        >
          <ArrowLeft className="w-4 h-4 text-[#a1a1aa]" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-[#f4f4f5]">New Pipeline</h1>
          <p className="text-sm text-[#a1a1aa] mt-1">
            Choose a data source to connect to OpenMetadata
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {sources.map((source) => (
          <button
            key={source.type}
            onClick={() => {
              if (!source.ready) {
                toast.info(`${source.label} connector coming soon`);
                return;
              }
              createMutation.mutate({ sourceType: source.type });
            }}
            disabled={
              createMutation.isPending &&
              createMutation.variables?.sourceType === source.type
            }
            className={`relative bg-[#1a1a1e] border border-[#2e2e38] ${source.color} rounded-xl p-5 text-left transition-all group disabled:opacity-50 cursor-pointer`}
          >
            {!source.ready && (
              <span className="absolute top-3 right-3 text-[10px] px-2 py-0.5 bg-[#2e2e38] text-[#a1a1aa] rounded-full font-medium">
                Soon
              </span>
            )}
            <div className="text-3xl mb-3">{source.icon}</div>
            <div className="font-semibold text-sm text-[#f4f4f5] mb-1">
              {source.label}
            </div>
            <div className="text-xs text-[#a1a1aa]">{source.description}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
