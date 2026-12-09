import { Text } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import { AppHeader } from '@/ui/navigation/app-header';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppChromeProvider, BottomNavSlots, useBottomNav } from '@/ui/navigation/app-chrome';
import { barButton, withChrome } from '../shared/with-chrome';

const mockBack = jest.fn();
const mockReplace = jest.fn();
let mockCanGoBack = true;
jest.mock('expo-router', () => ({
  useRouter: () => ({ back: mockBack, canGoBack: () => mockCanGoBack, replace: mockReplace }),
}));

beforeEach(() => {
  (globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  mockBack.mockReset();
  mockReplace.mockReset();
  mockCanGoBack = true;
});

async function render(node: React.ReactElement) {
  let root!: ReactTestRenderer;
  await act(async () => {
    root = create(withChrome(node, 'mayorista'));
  });
  return root;
}

function texts(root: ReactTestRenderer) {
  return root.root.findAll((node) => node.type === Text).map((node) => [node.props.children].flat().join(''));
}

// Spec 011 (RQ-ST02, CL-ST07).
describe('bottom bar', () => {
  it('goes back, or to the menu when there is no previous screen, and always offers the menu', async () => {
    const root = await render(<Text>Pantalla</Text>);
    await act(async () => barButton(root, 'Atrás').props.onPress());
    expect(mockBack).toHaveBeenCalledTimes(1);
    mockCanGoBack = false;
    await act(async () => barButton(root, 'Atrás').props.onPress());
    expect(mockReplace).toHaveBeenLastCalledWith('/home');
    await act(async () => barButton(root, 'Menú principal').props.onPress());
    expect(mockReplace).toHaveBeenCalledTimes(2);
    // Spec 030 (H02): without a step there is no «Siguiente» at all. Spec 031
    // (CL-31-07): the capsule keeps «→» in its place, dimmed and disabled.
    expect(root.root.findAll((node) => node.props.accessibilityLabel === 'Siguiente')).toHaveLength(0);
    expect(barButton(root, 'Sin paso siguiente').props.disabled).toBe(true);
  });

  it('uses the step back and the step action a screen declares, with their disabled state', async () => {
    const stepBack = jest.fn();
    const review = jest.fn();
    function Step({ busy }: { busy: boolean }) {
      useBottomNav({
        back: { accessibilityLabel: 'Volver a datos', label: 'Atrás', onPress: stepBack },
        next: { disabled: busy, label: 'Revisar y cerrar pesaje', onPress: review },
      });
      return null;
    }
    let root!: ReactTestRenderer;
    await act(async () => {
      root = create(withChrome(<Step busy />));
    });
    expect(barButton(root, 'Revisar y cerrar pesaje').props.disabled).toBe(true);
    await act(async () => {
      root.update(withChrome(<Step busy={false} />));
    });
    expect(barButton(root, 'Revisar y cerrar pesaje').props.disabled).toBe(false);
    await act(async () => barButton(root, 'Revisar y cerrar pesaje').props.onPress());
    await act(async () => barButton(root, 'Volver a datos').props.onPress());
    expect(review).toHaveBeenCalledTimes(1);
    expect(stepBack).toHaveBeenCalledTimes(1);
    expect(mockBack).not.toHaveBeenCalled();
  });

  // Spec 031 (CL-31-02, CL-31-07): in Anote the summary of what is saved sits
  // beside the capsule.
  it('shows the summary of the step beside its action and updates it', async () => {
    function Sheet({ summary }: { summary?: string }) {
      useBottomNav({ next: { label: 'Guardar compra', onPress: jest.fn(), summary } });
      return null;
    }
    let root!: ReactTestRenderer;
    await act(async () => {
      root = create(withChrome(<Sheet />));
    });
    expect(root.root.findAll((node) => node.props.testID === 'bottom-nav-summary')).toHaveLength(0);
    await act(async () => {
      root.update(withChrome(<Sheet summary="3 sacos · 316 kg · S/ 1,565.00" />));
    });
    const summary = root.root.findAll((node) => typeof node.type === 'string' && node.props.testID === 'bottom-nav-summary');
    expect(summary.map((node) => node.props.accessibilityLabel)).toEqual(['Resumen: 3 sacos · 316 kg · S/ 1,565.00']);
  });

  it('keeps the bar of the surrounding screen when a nested part declares nothing, and restores the default on unmount', async () => {
    const review = jest.fn();
    function Flow({ nested, mounted = true }: { nested: boolean; mounted?: boolean }) {
      return (
        <>
          {mounted ? <BottomNavSlots next={{ label: 'Confirmar liquidación', onPress: review }} /> : null}
          {nested ? <BottomNavSlots back={null} next={null} /> : null}
        </>
      );
    }
    let root!: ReactTestRenderer;
    await act(async () => {
      root = create(withChrome(<Flow nested />));
    });
    expect(barButton(root, 'Confirmar liquidación')).toBeTruthy();
    await act(async () => {
      root.update(withChrome(<Flow nested mounted={false} />));
    });
    expect(root.root.findAll((node) => node.props.label === 'Confirmar liquidación')).toHaveLength(0);
  });
});

// Spec 011 (RQ-ST03, CL-ST18).
describe('header', () => {
  // Spec 030 (H10): the module pill is no longer drawn next to the title.
  it('shows the user with the role, the title without a module pill and, on the menu, the brand', async () => {
    const root = await render(<AppHeader eyebrow="VENTA · COBRANZAS" subtitle="Saldos por cobrar" title="Cobranzas" />);
    expect(root.root.findAll((node) => node.props.testID === 'brand-mark')).toHaveLength(0);
    expect(texts(root)).toEqual(expect.arrayContaining(['Cobranzas', 'mayorista']));
    // Spec 031 (RQ-31-04): no slogan under the title.
    expect(texts(root)).not.toContain('Saldos por cobrar');
    expect(texts(root)).not.toContain('VENTA · COBRANZAS');
    expect(root.root.findAll((node) => node.type === Text && node.props.accessibilityRole === 'header')[0]!.props.children).toBe('Cobranzas');
    expect(root.root.findAll((node) => node.props.accessibilityLabel === 'Usuario: mayorista').length).toBeGreaterThan(0);
    await act(async () => root.update(withChrome(<AppHeader title="Menú principal" variant="brand" />, 'mayorista')));
    expect(root.root.findAll((node) => node.props.testID === 'brand-mark').length).toBeGreaterThan(0);
    expect(texts(root)).toEqual(expect.arrayContaining(['MAÑAY', 'Gestión comercial de papa']));
  });

  // Spec 030 (H03): the connection is shown once, in the chip, not next to the user.
  it('shows the state of the queue once, in the chip, and opens it from there', async () => {
    const open = jest.fn();
    let root!: ReactTestRenderer;
    const header = (tone: 'ok' | 'pending' | 'warning', title: string, detail: string) => (
      <SafeAreaProvider initialMetrics={{ frame: { height: 800, width: 1280, x: 0, y: 0 }, insets: { bottom: 0, left: 0, right: 0, top: 0 } }}>
        <AppChromeProvider connection={{ accessibilityLabel: `${title}, ${detail}`, detail, onPress: open, title, tone }} role="Mayorista" username="mayorista">
          <AppHeader title="Compra" />
        </AppChromeProvider>
      </SafeAreaProvider>
    );
    await act(async () => { root = create(header('ok', 'En línea', 'Sincronizado')); });
    expect(texts(root)).toEqual(expect.arrayContaining(['En línea · Sincronizado', 'Mayorista']));
    expect(texts(root)).not.toContain('En línea');
    await act(async () => root.root.findAll((node) => node.props.testID === 'sync-chip' && typeof node.props.onPress === 'function')[0]!.props.onPress());
    expect(open).toHaveBeenCalledTimes(1);
    await act(async () => root.update(header('warning', 'No se pudieron recuperar los pendientes', 'Revisar')));
    expect(texts(root)).toEqual(expect.arrayContaining(['No se pudieron recuperar los pendientes · Revisar']));
    expect(texts(root)).not.toContain('En línea · Sincronizado');
  });
});
