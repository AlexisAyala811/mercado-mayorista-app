import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { floatingBarClearance } from '@/ui/navigation/bottom-nav';
import { AppScreen } from '@/ui/components';
import { AppChromeProvider } from '@/ui/navigation/app-chrome';

// Spec 031 (CL-31-10): the bottom bar keeps the bottom inset of the system, so
// a screen above it must not keep it too; without the bar the screen keeps it.
async function render(bottomBar: boolean, scrollable = true) {
  let root!: ReactTestRenderer;
  await act(async () => {
    root = create(
      <AppChromeProvider bottomBar={bottomBar} username="demo">
        <AppScreen scrollable={scrollable}><Text>Pantalla</Text></AppScreen>
      </AppChromeProvider>,
    );
  });
  return root;
}

const edgesOf = (root: ReactTestRenderer) => root.root.findByType(SafeAreaView).props.edges;

describe('AppScreen and the bottom bar (CL-31-10)', () => {
  it('leaves the bottom inset to the bar when the bar is on screen', async () => {
    expect(edgesOf(await render(true))).toEqual(['top', 'left', 'right']);
    expect(edgesOf(await render(true, false))).toEqual(['top', 'left', 'right']);
  });

  it('keeps every inset without the bar', async () => {
    expect(edgesOf(await render(false))).toBeUndefined();
  });

  // Spec 031 (CL-31-16): the bar floats, so the content ends above it.
  it('leaves at its end the space of the floating bar', async () => {
    const bottomOf = (root: ReactTestRenderer) => StyleSheet.flatten(root.root.findByType(ScrollView).props.contentContainerStyle).paddingBottom;
    expect(bottomOf(await render(true))).toBe(floatingBarClearance);
    expect(bottomOf(await render(false))).toBe(0);
  });
});
