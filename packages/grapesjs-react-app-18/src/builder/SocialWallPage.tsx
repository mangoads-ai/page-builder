import GrapesJsEditor, { EditorProps } from '@grapesjs/react';
import { defaultEditorProps } from './common';

export default function SocialWallPage(props: Partial<EditorProps>) {
  return (
    <div className="h-screen flex flex-col">
      <GrapesJsEditor className="gjs-custom-editor" {...defaultEditorProps} {...props} />
    </div>
  );
}