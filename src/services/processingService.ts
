type ActionType = "extract_fields" | "transform_keys" | "enrich_metadata";

export const processPayload = (
  actionType: ActionType,
  config: any,
  payload: any
) => {
  switch (actionType) {
    case "extract_fields":
      return extractFields(config, payload);
    case "transform_keys":
      return transformKeys(config, payload);
    case "enrich_metadata":
      return enrichMetadata(config, payload);
    default:
      return payload;
  }
};

const extractFields = (config: any, payload: any) => {
  const result: any = {};

  for (const field of config.fields || []) {
    if (payload[field] !== undefined) {
      result[field] = payload[field];
    }
  }

  return result;
};

const transformKeys = (config: any, payload: any) => {
  const result: any = {};

  for (const key in payload) {
    let newKey = key;

    if (config.mode === "uppercase") {
      newKey = key.toUpperCase();
    } else if (config.mode === "lowercase") {
      newKey = key.toLowerCase();
    }

    result[newKey] = payload[key];
  }

  return result;
};

const enrichMetadata = (config: any, payload: any) => {
  return {
    ...payload,
    metadata: {
      processedAt: new Date().toISOString(),
      ...(config.includeOriginal ? { original: payload } : {}),
    },
  };
};
