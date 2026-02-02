import { EditorProps } from '@grapesjs/react';
import { mdiCheckBold, mdiClose } from '@mdi/js';
import Icon from '@mdi/react';
import type { Editor, ProjectData } from 'grapesjs';
import { useCallback, useMemo, useState, useEffect } from 'react';
import CustomEditor from './builder/CustomEditor';
import DefaultEditor from './builder/DefaultEditor';
import EditorWaitReady from './builder/EditorWaitReady';
import { getDateString } from './builder/common';
import DefaultCustomEditor from './builder/DefaultCustomEditor';
import { GalleryModal } from './builder/components/gallery';

enum Examples {
  Default = 'Default UI Editor',
  Custom = 'Custom UI Editor',
  DefaultCustom = 'Default & Custom UI Editor',
  WaitReady = 'Editor wait Ready'
}

function App() {
  const [editor, setEditor] = useState<Editor>();
  const [ready, setReady] = useState<Editor>();
  const [projectData, setProjectData] = useState<ProjectData>();
  const [projectDataDate, setProjectDataDate] = useState<Date>();
  const [selectedExample, setSelectedExample] = useState(Examples.Custom);
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [galleryCallback, setGalleryCallback] = useState<((url: string) => void) | null>(null);
  
  const mountedIconCls = `inline-block ${editor ? 'text-green-400' : 'text-red-400'}`;
  const readyIconCls = `inline-block ${ready ? 'text-green-400' : 'text-red-400'}`;

  // Handle gallery modal events from GrapesJS
  useEffect(() => {
    const handleOpenGalleryModal = (event: CustomEvent) => {
      const { onSelect } = event.detail;
      setGalleryCallback(() => onSelect);
      setIsGalleryOpen(true);
    };

    window.addEventListener('openGalleryModal', handleOpenGalleryModal as EventListener);
    
    return () => {
      window.removeEventListener('openGalleryModal', handleOpenGalleryModal as EventListener);
    };
  }, []);

  const handleGallerySelect = (item: any) => {
    if (item && item.type === 'image' && galleryCallback) {
      galleryCallback(item.url);
    }
    setIsGalleryOpen(false);
    setGalleryCallback(null);
  };

  const handleGalleryClose = () => {
    setIsGalleryOpen(false);
    setGalleryCallback(null);
  };

  const onProjectUpdate = useCallback<Required<EditorProps>['onUpdate']>(pd => {
    setProjectData(pd);
    setProjectDataDate(new Date());
    projectData;
  }, []);

  const exampleOptions = useMemo(
    () =>
      Object.entries(Examples).map(([key, value]) => (
        <option key={key} value={value}>
          {value}
        </option>
      )),
    []
  );

  const onExampleChange = (ev: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedExample(ev.target.value as Examples);
    setEditor(undefined);
    setReady(undefined);
  };

  let EditorToRender = DefaultEditor;

  switch (selectedExample) {
    case Examples.Custom:
      EditorToRender = CustomEditor;
      break;
    case Examples.DefaultCustom:
      EditorToRender = DefaultCustomEditor;
      break;
    case Examples.WaitReady:
      EditorToRender = EditorWaitReady;
      break;
  }

  (window as any).editor = editor;

  return (
    <div className="flex flex-col h-screen text-sm text-white bg-slate-900" style={{ height: '100vh', width: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <div className="flex gap-3 p-3 items-center">
        <div>
          <select className="rounded-sm bg-slate-700 p-1" value={selectedExample} onChange={onExampleChange}>
            {exampleOptions}
          </select>
        </div>
        <div className="flex gap-2 items-center">
          Mounted:
          <Icon size={0.7} path={editor ? mdiCheckBold : mdiClose} className={mountedIconCls} />
        </div>
        <div className="flex gap-2 items-center">
          Ready:
          <Icon size={0.7} path={ready ? mdiCheckBold : mdiClose} className={readyIconCls} />
        </div>
        {!!projectDataDate && <div>Last update: {getDateString(projectDataDate)}</div>}
      </div>
      <div className="flex-grow overflow-auto" style={{ flex: 1, overflow: 'auto', height: '100%', display: 'flex', flexDirection: 'column' }}>
        <EditorToRender onEditor={setEditor} onReady={setReady} onUpdate={onProjectUpdate} />
      </div>
      <GalleryModal
        isOpen={isGalleryOpen}
        onClose={handleGalleryClose}
        onSelect={handleGallerySelect}
        selectable={true}
      />
    </div>
  );
}

export default App;