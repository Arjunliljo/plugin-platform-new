// optional, the first letter is shown without it
const icons = import.meta.glob<string>('../../../../plugins/*/frontend/icon.svg', {
  eager: true,
  import: 'default',
  query: '?url',
});

export function getPluginIcon(pluginId: string): string | undefined {
  return icons[`../../../../plugins/${pluginId}/frontend/icon.svg`];
}
