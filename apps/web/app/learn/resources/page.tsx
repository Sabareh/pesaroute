"use client";

import { ChevronDown, LockKeyhole, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../lib/auth";
import { confidenceLabel } from "../../lib/labels";
import { learningApi, type LearningResource } from "../../lib/learning";
import { LearningListSkeleton, LearningLoadError, SourceFooter } from "../ui";
import TopicArt from "../../components/TopicArt";

const TYPE_LABELS: Record<string, string> = {
  guide: "Guides",
  cheat_sheet: "Cheat sheets",
  tutorial: "Tutorials",
  glossary: "Glossary",
  market_brief: "Market briefs",
  checklist: "Checklists"
};

export default function ResourcesPage() {
  const { token, ready } = useAuth();
  const [resources, setResources] = useState<LearningResource[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");

  useEffect(() => {
    if (!ready) return;
    let active = true;
    setLoading(true);
    setError(null);
    learningApi
      .resources(token)
      .then((data) => active && setResources(data))
      .catch(() => active && setError("Resources are temporarily unavailable. Check your connection and try again."))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [ready, token, retryKey]);

  const availableTypes = useMemo(() => Array.from(new Set(resources.map((resource) => resource.resource_type))).sort(), [resources]);
  const visibleResources = useMemo(() => {
    const term = query.trim().toLowerCase();
    return resources.filter((resource) => {
      const searchText = `${resource.title} ${resource.body} ${resource.resource_type}`.toLowerCase();
      return (typeFilter === "all" || resource.resource_type === typeFilter) && (!term || searchText.includes(term));
    });
  }, [resources, query, typeFilter]);
  const grouped = useMemo(() => {
    const map = new Map<string, LearningResource[]>();
    for (const resource of visibleResources) {
      const key = resource.resource_type;
      map.set(key, [...(map.get(key) || []), resource]);
    }
    return map;
  }, [visibleResources]);

  return (
    <div>
      <header className="grid gap-5 border-b border-border pb-7 sm:grid-cols-[minmax(0,1fr)_200px] sm:items-center">
        <div><h1 className="pr-page-title">Verify what you are learning.</h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-textSecondary">Open a guide, checklist, or glossary entry when you need it. Expand each resource to inspect its source notes and review status.</p></div>
        <TopicArt subject="reference documents" className="aspect-[3/1] sm:aspect-[4/3]" />
      </header>

      <div className="grid gap-3 border-b border-border py-5 sm:grid-cols-[minmax(0,1fr)_220px_auto] sm:items-center">
        <label className="flex min-h-11 items-center gap-2 rounded-[6px] border border-border bg-surface px-3 transition focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
          <span className="sr-only">Search learning resources</span>
          <Search className="h-4 w-4 flex-none text-textTertiary" aria-hidden />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search resources" className="min-w-0 flex-1 bg-transparent text-base text-textPrimary placeholder:text-textTertiary focus:outline-none sm:text-sm" />
        </label>
        <label>
          <span className="sr-only">Resource type</span>
          <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)} className="h-11 w-full rounded-[6px] border border-border bg-surface px-3 text-base text-textPrimary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 sm:text-sm">
            <option value="all">All resource types</option>
            {availableTypes.map((type) => <option key={type} value={type}>{TYPE_LABELS[type] || formatLabel(type)}</option>)}
          </select>
        </label>
        <p className="text-sm tabular-nums text-textSecondary sm:text-right">{visibleResources.length} item{visibleResources.length === 1 ? "" : "s"}</p>
      </div>

      {error ? (
        <div className="mt-6"><LearningLoadError message={error} onRetry={() => setRetryKey((value) => value + 1)} /></div>
      ) : loading ? (
        <LearningListSkeleton label="Loading learning resources" />
      ) : visibleResources.length === 0 ? (
        <div className="border-b border-border py-10">
          <p className="text-sm font-semibold text-textPrimary">{resources.length === 0 ? "No resources are published yet." : "No resources match your search."}</p>
          <p className="mt-1 text-sm text-textSecondary">{resources.length === 0 ? "Published reference material will appear here." : "Try another phrase or choose all resource types."}</p>
        </div>
      ) : (
        <div className="space-y-10 pt-8">
          {Array.from(grouped.entries()).map(([type, items]) => (
            <section key={type} aria-labelledby={`resource-group-${type}`}>
              <h2 id={`resource-group-${type}`} className="text-lg font-semibold text-textPrimary">{TYPE_LABELS[type] || formatLabel(type)}</h2>
              <div className="mt-3 divide-y divide-border border-y border-border">
                {items.map((resource) => <ResourceRow key={resource.id} resource={resource} />)}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

function ResourceRow({ resource }: { resource: LearningResource }) {
  const preview = resourcePreview(resource);

  if (resource.locked) {
    return (
      <div className="pr-learn-deferred-row grid gap-3 py-5 sm:grid-cols-[minmax(0,1fr)_160px] sm:items-center sm:px-3">
        <div>
          <p className="text-base font-semibold text-textPrimary">{resource.title}</p>
          <p className="mt-1 text-sm text-textSecondary">Premium resource. Sign in with Premium to read.</p>
        </div>
        <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-textSecondary"><LockKeyhole className="h-3.5 w-3.5" aria-hidden /> Premium</p>
      </div>
    );
  }

  return (
    <details className="pr-learn-deferred-row group">
      <summary className="grid min-h-24 cursor-pointer list-none grid-cols-[minmax(0,1fr)_24px] gap-3 py-5 transition active:bg-surfaceSubtle/60 hover:bg-surfaceSubtle/60 sm:grid-cols-[minmax(0,1fr)_160px_24px] sm:items-center sm:px-3">
        <span>
          <span className="block text-base font-semibold text-textPrimary">{resource.title}</span>
          <span className="mt-1 block max-w-2xl text-sm leading-6 text-textSecondary">{preview}</span>
        </span>
        <span className="col-start-1 text-xs text-textTertiary sm:col-start-auto">{confidenceLabel(resource.source_confidence)}</span>
        <ChevronDown className="col-start-2 row-start-1 h-4 w-4 self-center justify-self-end text-textTertiary transition group-open:rotate-180 sm:col-start-auto sm:row-start-auto" aria-hidden />
      </summary>
      <div className="border-t border-border bg-surfaceSubtle/35 px-3 py-6 sm:px-6">
        <p className="max-w-3xl text-sm leading-7 text-textSecondary">{resource.body}</p>
        {resource.next_review_due_at ? <p className="mt-4 text-xs text-textTertiary">Next review due {formatReviewDate(resource.next_review_due_at)}</p> : null}
        <div className="max-w-3xl"><SourceFooter sources={resource.content_sources} sourceLabel={resource.source_label} confidence={resource.source_confidence} /></div>
      </div>
    </details>
  );
}

function resourcePreview(resource: LearningResource): string {
  const title = resource.title.trim();
  let body = resource.body.trim();
  if (body.toLocaleLowerCase().startsWith(title.toLocaleLowerCase())) {
    body = body.slice(title.length).replace(/^[\s:;,.\-]+/, "").trim();
  }
  const sentenceEnd = body.search(/[.!?](?:\s|$)/);
  const preview = sentenceEnd >= 0 ? body.slice(0, sentenceEnd + 1) : body;
  return preview.length > 180 ? `${preview.slice(0, 177).trimEnd()}...` : preview;
}

function formatReviewDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "date unavailable";
  return new Intl.DateTimeFormat("en-KE", { day: "numeric", month: "short", year: "numeric" }).format(date);
}

function formatLabel(value: string): string {
  return value.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}
