import { PagesResultProps } from '@grapesjs/react';
import { mdiDelete, mdiCog, mdiArrowLeft } from '@mdi/js';
import Icon from '@mdi/react';
import TextField from '@mui/material/TextField';
import TextareaAutosize from '@mui/material/TextareaAutosize';
import Button from '@mui/material/Button';
import { useState } from 'react';
import { BTN_CLS, MAIN_BORDER_COLOR, ROUND_BORDER_COLOR, ICON_SIZES, cx } from '../common';

// Define the PageSettings interface
interface PageSettings {
  name: string;
  title: string;
  description: string;
  favicon: string;
  keywords: string;
  socialTitle: string;
  socialImage: string;
  socialDescription: string;
  customHead: string;
  customBody: string;
}

// Default page settings
const DEFAULT_PAGE_SETTINGS: PageSettings = {
  name: 'New Page',
  title: '',
  description: '',
  favicon: '',
  keywords: '',
  socialTitle: '',
  socialImage: '',
  socialDescription: '',
  customHead: '',
  customBody: ''
};

export default function CustomPageManager({ pages, selected, add, remove, select }: PagesResultProps) {
  const [newPage, setNewPage] = useState('');
  const [editingPage, setEditingPage] = useState<any>(null);
  const [settings, setSettings] = useState<PageSettings>(DEFAULT_PAGE_SETTINGS);

  const openSettings = (page: any) => {
    setEditingPage(page);
    // Get existing settings from page or use defaults
    const pageSettings = (page as any).settings || DEFAULT_PAGE_SETTINGS;
    setSettings({
      ...DEFAULT_PAGE_SETTINGS,
      ...pageSettings,
      name: page.getName() || pageSettings.name
    });
  };

  const closeSettings = () => {
    setEditingPage(null);
  };

  const saveSettings = () => {
    if (editingPage) {
      // Update page name
      editingPage.set('name', settings.name);
      
      // Store settings in page
      (editingPage as any).settings = settings;
      
      // If this is the selected page, trigger an update
      if (editingPage === selected) {
        // This might trigger a re-render
      }
    }
    closeSettings();
  };

  const handleChange = (field: keyof PageSettings, value: string) => {
    setSettings(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // If we're editing settings, show the settings form instead of the page list
  if (editingPage) {
    return (
      <div className="gjs-custom-page-manager text-left p-2">
        <div className="flex items-center pb-2 mb-2 border-b border-slate-500">
          <button
            type="button"
            className={cx(BTN_CLS, '!px-3 flex items-center')}
            onClick={closeSettings}
          >
            <Icon size={ICON_SIZES.property} path={mdiArrowLeft} />
          </button>
          <h3 className="flex-grow text-center font-bold">Page Settings</h3>
        </div>
        
        <div className="flex flex-col gap-4 py-2 max-h-[calc(100vh-100px)] overflow-y-auto">
          {/* Basic Settings */}
          <div className="flex flex-col gap-2">
            <h3 className="font-bold text-lg">Basic Settings</h3>
            <TextField
              label="Name"
              value={settings.name}
              onChange={(e) => handleChange('name', e.target.value)}
              fullWidth
              size="small"
            />
            <TextField
              label="Title"
              value={settings.title}
              onChange={(e) => handleChange('title', e.target.value)}
              fullWidth
              size="small"
              helperText="The title is the name of the page that appears in the browser tab"
            />
            <TextField
              label="Description"
              value={settings.description}
              onChange={(e) => handleChange('description', e.target.value)}
              fullWidth
              multiline
              rows={3}
              size="small"
              helperText="A short summary of the page content"
            />
            <TextField
              label="Favicon URL"
              value={settings.favicon}
              onChange={(e) => handleChange('favicon', e.target.value)}
              fullWidth
              size="small"
              helperText="The small icon that appears in the browser tab"
            />
            <TextField
              label="Keywords"
              value={settings.keywords}
              onChange={(e) => handleChange('keywords', e.target.value)}
              fullWidth
              size="small"
              helperText="Words or phrases that describe the content of the page"
            />
          </div>

          {/* Social Media Settings */}
          <div className="flex flex-col gap-2">
            <h3 className="font-bold text-lg">Social Media</h3>
            <TextField
              label="Social Title"
              value={settings.socialTitle}
              onChange={(e) => handleChange('socialTitle', e.target.value)}
              fullWidth
              size="small"
              helperText="The title is the name of the page that appears on social networks"
            />
            <TextField
              label="Social Image URL"
              value={settings.socialImage}
              onChange={(e) => handleChange('socialImage', e.target.value)}
              fullWidth
              size="small"
              helperText="The image is the picture that appears on social networks"
            />
            <TextField
              label="Social Description"
              value={settings.socialDescription}
              onChange={(e) => handleChange('socialDescription', e.target.value)}
              fullWidth
              multiline
              rows={3}
              size="small"
              helperText="A short summary of the page content that appears on social networks"
            />
          </div>

          {/* Custom HTML Settings */}
          <div className="flex flex-col gap-2">
            <h3 className="font-bold text-lg">Custom HTML</h3>
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium">Custom Head HTML</label>
              <TextareaAutosize
                minRows={4}
                value={settings.customHead}
                onChange={(e) => handleChange('customHead', e.target.value)}
                className="w-full p-2 border rounded text-sm"
                placeholder="Add any custom HTML (e.g., meta tags, stylesheets, scripts) to be included in the <head> section of the page"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium">Custom Body HTML</label>
              <TextareaAutosize
                minRows={4}
                value={settings.customBody}
                onChange={(e) => handleChange('customBody', e.target.value)}
                className="w-full p-2 border rounded text-sm"
                placeholder="Add any custom HTML (e.g., scripts, tracking codes) to be included just before the closing </body> tag"
              />
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <Button onClick={closeSettings} color="secondary" fullWidth>
              Cancel
            </Button>
            <Button onClick={saveSettings} variant="contained" color="primary" fullWidth>
              Save
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Show the normal page list
  return (
    <div className="gjs-custom-page-manager text-left p-2">
      <div className="flex pb-2">
        <TextField
          placeholder="New page"
          value={newPage}
          onChange={ev => setNewPage(ev.target.value)}
          size="small"
          fullWidth
        />
        <button
          type="button"
          className={cx(BTN_CLS, 'ml-2 !px-3 flex items-center', !newPage ? 'opacity-50' : '')}
          onClick={() => {
            newPage && add({ name: newPage });
            setNewPage('');
          }}
          disabled={!newPage}
        >
          +
        </button>
      </div>
      <div className="flex flex-col gap-2 max-h-[200px] overflow-y-auto">
        {pages.map(page => (
          <div
            key={page.getId()}
            className={cx(
              'flex items-center p-2 cursor-pointer',
              ROUND_BORDER_COLOR,
              page === selected && 'bg-sky-900/50'
            )}
            onClick={() => select(page)}
          >
            <div className="flex-grow">{page.getName()}</div>
            <button
              type="button"
              className={cx(BTN_CLS, '!px-3 flex items-center ml-2')}
              onClick={ev => {
                ev.stopPropagation();
                openSettings(page);
              }}
            >
              <Icon size={ICON_SIZES.property} path={mdiCog} />
            </button>
            {pages.length > 1 && (
              <button
                type="button"
                className={cx(BTN_CLS, '!px-3 flex items-center ml-2')}
                onClick={ev => {
                  ev.stopPropagation();
                  remove(page);
                }}
              >
                <Icon size={ICON_SIZES.property} path={mdiDelete} />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}