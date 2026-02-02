import GrapesJsEditor, {
  AssetsProvider,
  BlocksProvider,
  EditorProps,
  LayersProvider,
  ModalProvider,
  PagesProvider,
  SelectorsProvider,
  StylesProvider,
  TraitsProvider
} from '@grapesjs/react';
import { ThemeProvider } from '@mui/material/styles';
import { customTheme, defaultEditorProps } from './common';
import CustomAssetManager from './components/CustomAssetManager';
import CustomModal from './components/CustomModal';
import CustomBlockManager from './components/CustomBlockManager';
import CustomLayerManager from './components/CustomLayerManager';
import CustomSelectorManager from './components/CustomSelectorManager';
import CustomStyleManager from './components/CustomStyleManager';
import CustomTraitManager from './components/CustomTraitManager';
import CustomPageManager from './components/CustomPageManager';
import './style.css';

export default function DefaultCustomEditor(props: Partial<EditorProps>) {
  // Only include pluginsOpts if Firebase is configured
  const hasFirebaseConfig = 
    import.meta.env.VITE_FIREBASE_API_KEY && 
    import.meta.env.VITE_FIREBASE_PROJECT_ID;

  const editorPropsWithFirestore = hasFirebaseConfig
    ? {
        ...defaultEditorProps,
        storageManager: {
          type: 'firestore',
          autosave: true,
          autoload: true,
          stepsBeforeSave: 1
        }
        // Remove pluginsOpts to avoid duplicate Firebase initialization
        // The plugin will get its configuration from the global scope
      }
    : {
        ...defaultEditorProps,
        storageManager: false // Disable storage manager if no Firebase config
      };

  return (
    <ThemeProvider theme={customTheme}>
      <GrapesJsEditor className="gjs-default-custom-editor" {...editorPropsWithFirestore} {...props}>
        <SelectorsProvider>
          {({ Container, ...props }) => (
            <Container>
              <CustomSelectorManager {...props} />
            </Container>
          )}
        </SelectorsProvider>
        <StylesProvider>
          {({ Container, ...props }) => (
            <Container>
              <CustomStyleManager {...props} />
            </Container>
          )}
        </StylesProvider>
        <TraitsProvider>
          {({ Container, ...props }) => (
            <Container>
              <CustomTraitManager {...props} />
            </Container>
          )}
        </TraitsProvider>
        <LayersProvider>
          {({ Container, ...props }) => (
            <Container>
              <CustomLayerManager {...props} />
            </Container>
          )}
        </LayersProvider>
        <BlocksProvider>
          {({ Container, ...props }) => (
            <Container>
              <CustomBlockManager {...props} />
            </Container>
          )}
        </BlocksProvider>
        <AssetsProvider>
          {({ assets, select, close, open, types, Container }) => (
            <Container>
              <CustomAssetManager assets={assets} select={select} close={close} open={open} types={types} />
            </Container>
          )}
        </AssetsProvider>
        <PagesProvider>
          {props => <CustomPageManager {...props} />}
        </PagesProvider>
      </GrapesJsEditor>
    </ThemeProvider>
  );
}