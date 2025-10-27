export function thumb(src: { path: string; extension: string } | undefined, variant: 'portrait_xlarge' | 'portrait_uncanny' | 'standard_xlarge' = 'portrait_xlarge') {
  if (!src?.path) return '';
  return `${src.path}/${variant}.${src.extension}`;
}
