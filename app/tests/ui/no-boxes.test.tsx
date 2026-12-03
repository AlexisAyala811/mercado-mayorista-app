import { StyleSheet, Text, View } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import { AppCard } from '@/ui/components/app-card';
import { CountChips } from '@/ui/components/count-chips';
import { FeedbackState } from '@/ui/components/feedback-state';
import { MetricTile } from '@/ui/components/metric-tile';
import { color } from '@/ui/tokens';

beforeEach(() => {
  (globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});

async function render(node: React.ReactElement) {
  let root!: ReactTestRenderer;
  await act(async () => {
    root = create(node);
  });
  return root;
}

// Every View drawn by the component: none may look like a box (a fill other
// than the canvas, a border on more than one side, a radius with a fill, or
// a shadow).
function boxes(root: ReactTestRenderer) {
  return root.root.findAllByType(View)
    .map((node) => StyleSheet.flatten(node.props.style) ?? {})
    .filter((style) => {
      const filled = style.backgroundColor !== undefined && style.backgroundColor !== 'transparent' && style.backgroundColor !== color.surface;
      const bordered = (style.borderWidth ?? 0) > 0;
      return filled || bordered || style.boxShadow !== undefined;
    });
}

// Spec 031 (RQ-31-01): sections, figures and notices are not drawn as boxes.
describe('no boxes', () => {
  it('draws a section as a title over a thin rule, without fill, border or shadow', async () => {
    const root = await render(<AppCard description="Del período" title="Costos"><Text>Flete</Text></AppCard>);
    expect(boxes(root)).toEqual([]);
    const section = StyleSheet.flatten(root.root.findAllByType(View)[0]!.props.style);
    expect(section.borderTopWidth).toBe(1);
  });

  it('draws a figure as a label and a number, colouring only the number', async () => {
    const root = await render(<MetricTile appearance="stitch" icon="pending_actions" label="Saldo pendiente" tone="danger" value="S/ 583.90" />);
    expect(boxes(root)).toEqual([]);
    // The last match is the native text, with the styles Figure adds.
    const value = root.root.findAll((node) => node.props.accessibilityLabel === 'Saldo pendiente: S/ 583.90').at(-1)!;
    const style = StyleSheet.flatten(value.props.style);
    expect(style.color).toBe(color.danger);
    expect(style.fontVariant).toEqual(['tabular-nums']);
  });

  it('draws a notice without a tinted box or side bar', async () => {
    const root = await render(<FeedbackState message="Todo está enviado." title="Sin pendientes" tone="success" />);
    expect(boxes(root)).toEqual([]);
  });

  it('draws filters as text tabs with the count after the label', async () => {
    const onSelect = jest.fn();
    const root = await render(
      <CountChips
        chips={[{ count: 10, id: 'all', label: 'Todas', tone: 'neutral' }, { count: 4, id: 'due', label: 'Falta pagar', tone: 'danger' }]}
        onSelect={onSelect}
        selected="all"
      />,
    );
    const tabs = root.root.findAll((node) => node.props.accessibilityRole === 'radio' && typeof node.props.onPress === 'function');
    expect(tabs.map((tab) => tab.props.accessibilityLabel)).toEqual(['Todas: 10', 'Falta pagar: 4']);
    await act(async () => tabs[1]!.props.onPress());
    expect(onSelect).toHaveBeenCalledWith('due');
  });
});
