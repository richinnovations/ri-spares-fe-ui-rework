export const SEARCH_MODES = {
    PART: {
        id: "part",
        label: "Part Number",
        model: "TABULAR_PART_MODEL",
        allowedInputs: ["text"],
    },
    VIN: {
        id: "vin",
        label: "VIN",
        model: "TABULAR_VIN_MODEL",
        allowedInputs: ["text"],
    },
    BULK: {
        id: "bulk",
        label: "Upload File",
        model: "BATCH_PIPELINE",
        allowedInputs: ["file"],
    },
    SEMANTIC: {
        id: "semantic",
        label: "Smart Search",
        model: "SEMANTIC_MULTIMODAL",
        allowedInputs: ["text", "image", "voice"],
    },
};

export type SearchModeId = keyof typeof SEARCH_MODES;
