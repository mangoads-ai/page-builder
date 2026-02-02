import { SelectorsResultProps } from '@grapesjs/react';
import { mdiClose, mdiPlus } from '@mdi/js';
import Icon from '@mdi/react';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import TextField from '@mui/material/TextField';
import { useEffect, useRef, useState } from 'react';
import { BTN_CLS, MAIN_BG_COLOR, MAIN_BORDER_COLOR, ROUND_BORDER_COLOR, ICON_SIZES, cx } from '../common';

export default function CustomSelectorManager({ selectors, addSelector, removeSelector }: Omit<SelectorsResultProps, 'Container'>) {
  const [newSelector, setNewSelector] = useState('');
  const [newSelectorError, setNewSelectorError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const validateSelector = () => {
      if (!newSelector) return '';
      // Safely check for getLabel method
      if (selectors.find(s => typeof s.getLabel === 'function' && s.getLabel() === newSelector)) return 'Selector already exists';
      return '';
    };
    setNewSelectorError(validateSelector());
  }, [newSelector, selectors]);

  const handleAddSelector = () => {
    if (newSelector && !newSelectorError) {
      addSelector(newSelector);
      setNewSelector('');
    }
  };

  const handleKeyDown = (ev: React.KeyboardEvent) => {
    if (ev.key === 'Enter') {
      handleAddSelector();
    }
  };

  return (
    <div className="gjs-custom-selector-manager text-left p-2">
      <div className="flex pb-2">
        <TextField
          inputRef={inputRef}
          placeholder="New selector"
          value={newSelector}
          onChange={ev => setNewSelector(ev.target.value)}
          onKeyDown={handleKeyDown}
          error={!!newSelectorError}
          helperText={newSelectorError}
          size="small"
          fullWidth
        />
        <button
          type="button"
          className={cx(BTN_CLS, 'ml-2 !px-3 flex items-center', !newSelector || newSelectorError ? 'opacity-50' : '')}
          onClick={handleAddSelector}
          disabled={!newSelector || !!newSelectorError}
        >
          <Icon size={ICON_SIZES.property} path={mdiPlus} />
        </button>
      </div>
      <div className="flex flex-col gap-2 max-h-[200px] overflow-y-auto">
        {selectors.map((selector: any) => (
          <div 
            key={typeof selector.getId === 'function' ? selector.getId() : selector.toString()} 
            className={cx('flex items-center p-2', ROUND_BORDER_COLOR)}
          >
            <div className="flex-grow">
              {typeof selector.getLabel === 'function' ? selector.getLabel() : selector.name || 'Unnamed Selector'}
            </div>
            <button
              type="button"
              className={cx(BTN_CLS, '!px-3 flex items-center')}
              onClick={() => removeSelector(selector)}
            >
              <Icon size={ICON_SIZES.property} path={mdiClose} />
            </button>
          </div>
        ))}
        {!selectors.length && (
          <Accordion disableGutters>
            <AccordionSummary className={`${MAIN_BG_COLOR} ${MAIN_BORDER_COLOR}`}>
              Information
            </AccordionSummary>
            <AccordionDetails className={MAIN_BG_COLOR}>
              Add your first selector to get started
            </AccordionDetails>
          </Accordion>
        )}
      </div>
    </div>
  );
}