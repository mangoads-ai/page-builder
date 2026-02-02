import GrapesJsEditor, { EditorProps } from '@grapesjs/react';
import { defaultEditorProps } from './common';
import './style.css';

export default function DefaultEditor(props: Partial<EditorProps>) {
  // Always use MongoDB storage
  const editorPropsWithMongoDB = {
    ...defaultEditorProps,
    storageManager: {
      type: 'mongodb',
      autosave: true,
      autoload: true,
      stepsBeforeSave: 1
    }
  };

  return (
    <GrapesJsEditor 
      className="gjs-default-editor" 
      {...editorPropsWithMongoDB} 
      {...props} 
      style={{ height: '100vh', width: '100%', display: 'flex', flexDirection: 'column', flex: 1 }} 
    />
  );
}