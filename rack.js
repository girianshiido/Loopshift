// Consecutive, balanced banks of at most eight addresses. Shared by the
// physical rack and its inspector so address order never changes with layout.
export function rackBanks(n) {
  if (!Number.isInteger(n) || n < 1) return [];
  const count = Math.ceil(n / 8), width = Math.ceil(n / count);
  return Array.from({length:count}, (_, b) =>
    Array.from({length:Math.min(width,n-b*width)}, (_, i) => b*width+i));
}

export function rackGeometry(n) {
  const banks = rackBanks(n);
  const columns = banks[0]?.length ?? 1;
  const pitch = Math.min(148,1040 / columns);
  const w = pitch - 7;
  return banks.flatMap((bank,b) => bank.map(i => {
    const x = 724 + (i-bank[0]-(bank.length-1)/2)*pitch;
    const y = banks.length === 1 ? 832 : 948 - (banks.length-1-b)*218;
    return {i,x,y,pitch,w,scale:Math.min(.92,w/112),label:Math.min(56,w*.63)};
  }));
}
