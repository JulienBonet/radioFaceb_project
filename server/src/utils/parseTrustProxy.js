const parseTrustProxy = (value) => {
  if (!value?.trim()) return false;

  const normalized = value.trim().toLowerCase();

  if (normalized === 'true') {
    throw new Error(
      'TRUST_PROXY=true is not allowed; configure a trusted proxy'
    );
  }

  if (normalized === 'false') return false;

  if (/^\d+$/.test(normalized)) {
    const hops = Number(normalized);

    if (!Number.isSafeInteger(hops)) {
      throw new Error('TRUST_PROXY must be a safe integer');
    }

    return hops;
  }

  return value.trim();
};

export default parseTrustProxy;
