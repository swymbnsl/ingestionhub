import { create } from "zustand";
import type { FieldMapping } from "@/types/pipeline";

interface MappingStore {
  mappings: FieldMapping[];
  setMappings: (mappings: FieldMapping[]) => void;
  addMapping: (mapping: FieldMapping) => void;
  updateMapping: (id: string, updates: Partial<FieldMapping>) => void;
  removeMapping: (id: string) => void;
  clearMappings: () => void;
  autoMap: (
    sourceFields: string[],
    destFields: string[]
  ) => void;
}

function fuzzyMatch(a: string, b: string): boolean {
  const normalize = (s: string) => s.toLowerCase().replace(/[_\s-]/g, "");
  return normalize(a) === normalize(b);
}

export const useMappingStore = create<MappingStore>((set, get) => ({
  mappings: [],

  setMappings: (mappings) => set({ mappings }),

  addMapping: (mapping) =>
    set((state) => ({ mappings: [...state.mappings, mapping] })),

  updateMapping: (id, updates) =>
    set((state) => ({
      mappings: state.mappings.map((m) =>
        m.id === id ? { ...m, ...updates } : m
      ),
    })),

  removeMapping: (id) =>
    set((state) => ({
      mappings: state.mappings.filter((m) => m.id !== id),
    })),

  clearMappings: () => set({ mappings: [] }),

  autoMap: (sourceFields, destFields) => {
    const newMappings: FieldMapping[] = [];
    for (const dest of destFields) {
      const match = sourceFields.find((src) => fuzzyMatch(src, dest));
      if (match) {
        newMappings.push({
          id: `mapping-${Date.now()}-${Math.random()}`,
          sourceField: match,
          destField: dest,
          expression: null,
          mappingType: "direct",
        });
      }
    }
    set((state) => {
      const existingDests = new Set(state.mappings.map((m) => m.destField));
      const filtered = newMappings.filter((m) => !existingDests.has(m.destField));
      return { mappings: [...state.mappings, ...filtered] };
    });
  },
}));
