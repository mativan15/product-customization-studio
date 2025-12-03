import { StudioLayout } from './components/StudioLayout';
import { ConfiguratorProvider } from './context/ConfiguratorContext';

export default function App(): JSX.Element {
  return (
    <ConfiguratorProvider>
      <StudioLayout />
    </ConfiguratorProvider>
  );
}
