import { ModalResultProps } from '@grapesjs/react';
import { mdiClose } from '@mdi/js';
import Icon from '@mdi/react';
import Box from '@mui/material/Box';
import Fade from '@mui/material/Fade';
import Modal from '@mui/material/Modal';
import { MAIN_BG_COLOR, MAIN_TXT_COLOR, ICON_SIZES, cx } from '../common';
import { useEffect, useRef } from 'react';

const style = {
  position: 'absolute' as const,
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: '90%',
  maxHeight: '90%',
  border: 'none',
  boxShadow: 24,
  p: 0,
  display: 'flex',
  flexDirection: 'column'
};

export default function CustomModal({ open, title, content, close }: ModalResultProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  
  // Handle content rendering
  useEffect(() => {
    if (open && contentRef.current) {
      // Clear previous content
      contentRef.current.innerHTML = '';
      
      // Handle different content types
      if (content) {
        if (typeof content === 'string') {
          // If content is a string, set it as innerHTML
          contentRef.current.innerHTML = content;
        } else if (content instanceof HTMLElement) {
          // If content is an HTMLElement, append it
          contentRef.current.appendChild(content);
        } else {
          // For React elements, we'll render them normally
          // This case is handled by React itself
        }
      }
    }
  }, [open, content]);

  return (
    <Modal onClose={close} open={open}>
      <Fade in={open}>
        <Box sx={style} className={cx(MAIN_BG_COLOR, MAIN_TXT_COLOR, 'rounded')}>
          <div className="flex pb-3 px-4 pt-4">
            <div className="flex-grow text-lg font-bold">{title}</div>
            <div onClick={close} className="cursor-pointer">
              <Icon size={ICON_SIZES.property} path={mdiClose} />
            </div>
          </div>
          <div 
            ref={contentRef}
            className="flex-grow overflow-y-auto px-4 pb-4" 
            style={{ minHeight: '400px' }}
          >
            {/* For React elements, render them directly */}
            {content && typeof content !== 'string' && !(content instanceof HTMLElement) && content}
          </div>
        </Box>
      </Fade>
    </Modal>
  );
}