import GrapesJsEditor, { AssetsProvider, Canvas, EditorProps, ModalProvider } from '@grapesjs/react';
import { ThemeProvider } from '@mui/material/styles';
import { MAIN_BORDER_COLOR, customTheme, defaultEditorProps } from './common';
import CustomAssetManager from './components/CustomAssetManager';
import CustomModal from './components/CustomModal';
import RightSidebar from './components/RightSidebar';
import Topbar from './components/Topbar';
import './style.css';

export default function CustomEditor(props: Partial<EditorProps>) {
  // Only include pluginsOpts if Firebase is configured
  const hasFirebaseConfig = 
    import.meta.env.VITE_FIREBASE_API_KEY && 
    import.meta.env.VITE_FIREBASE_PROJECT_ID;

  const editorPropsWithFirestore = hasFirebaseConfig
    ? {
        ...defaultEditorProps,
        storageManager: {
          type: 'mongodb',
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
      <GrapesJsEditor 
        className="gjs-custom-editor" 
        {...editorPropsWithFirestore} 
        {...props}
        style={{ height: '100vh', width: '100%', display: 'flex', flexDirection: 'column' }}
      >
        <div 
          className={`flex h-full border-t ${MAIN_BORDER_COLOR}`} 
          style={{ height: '100vh', flex: 1, display: 'flex', flexDirection: 'row', overflow: 'hidden' }}
        >
          <div 
            className="gjs-column-m flex flex-col flex-grow" 
            style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}
          >
            <Topbar className="min-h-[48px]" />
            <Canvas 
              className="flex-grow gjs-custom-editor-canvas" 
              style={{ flex: 1, height: '100%', width: '100%', overflow: 'auto', minHeight: '100vh' }} 
            />
          </div>
          <RightSidebar className={`gjs-column-r w-[300px] border-l ${MAIN_BORDER_COLOR}`} style={{ overflow: 'auto' }} />
        </div>
        <ModalProvider>
          {({ open, title, content, close }) => (
            <CustomModal open={open} title={title} content={content} close={close} />
          )}
        </ModalProvider>
        <AssetsProvider>
          {({ assets, select, close, Container }) => (
            <Container>
              <CustomAssetManager assets={assets} select={select} close={close} />
            </Container>
          )}
        </AssetsProvider>
      </GrapesJsEditor>
    </ThemeProvider>
  );
}