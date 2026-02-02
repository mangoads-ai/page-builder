import GrapesJsEditor, { EditorProps } from '@grapesjs/react';
import { defaultEditorProps, slowStoragePlugin } from './common';
import FullSpinner from './components/FullSpinner';
import './style.css';

const options = {
  ...defaultEditorProps.options,
  storageManager: { 
    type: 'mongodb',
    autosave: true,
    autoload: true,
    stepsBeforeSave: 1
  }
};

const plugins = [
  ...defaultEditorProps.plugins!
];

export default function EditorWaitReady(props: Partial<EditorProps>) {
  return (
    <GrapesJsEditor
      className="gjs-editor-wait-ready"
      {...defaultEditorProps}
      options={options}
      plugins={plugins}
      {...props}
      waitReady={<FullSpinner />}
    />
  );
}