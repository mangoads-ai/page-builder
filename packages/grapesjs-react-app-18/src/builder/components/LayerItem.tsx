import { useEditor } from '@grapesjs/react';
import { mdiEyeOffOutline, mdiEyeOutline, mdiMenuDown } from '@mdi/js';
import Icon from '@mdi/react';
import type { Component } from 'grapesjs';
import { MouseEvent, useEffect, useMemo, useRef, useState } from 'react';
import { MAIN_BORDER_COLOR, ICON_SIZES, cx } from '../common';

export declare interface LayerItemProps extends React.HTMLProps<HTMLDivElement> {
  component: Component;
  level: number;
  draggingCmp?: Component;
  dragParent?: Component;
}

const itemStyle = { maxWidth: `100%` };

export default function LayerItem({ component, draggingCmp, dragParent, ...props }: LayerItemProps) {
  const editor = useEditor();
  const { Layers } = editor;
  const layerRef = useRef<HTMLDivElement>(null);
  const [layerData, setLayerData] = useState(Layers.getLayerData(component));
  const { open, selected, hovered, components, visible, name } = layerData;
  const componentsIds = components.map(cmp => cmp.getId());
  const isDragging = draggingCmp === component;
  const cmpHash = componentsIds.join('-');
  const level = props.level + 1;
  const isHovered = hovered || dragParent === component;

  useEffect(() => {
    level === 0 && setLayerData(Layers.getLayerData(component));
    if (layerRef.current) {
      (layerRef.current as any).__cmp = component;
    }
  }, [component]);

  const handleHover = (ev: MouseEvent) => {
    ev.preventDefault();
    ev.stopPropagation();
    Layers.setLayerData(component, { hovered: true });
  };

  const handleLeave = (ev: MouseEvent) => {
    ev.preventDefault();
    ev.stopPropagation();
    Layers.setLayerData(component, { hovered: false });
  };

  const handleSelect = (ev: MouseEvent) => {
    ev.preventDefault();
    ev.stopPropagation();
    editor.select(component);
  };

  const handleToggle = (ev: MouseEvent) => {
    ev.preventDefault();
    ev.stopPropagation();
    Layers.setLayerData(component, { open: !open });
  };

  const handleVisible = (ev: MouseEvent) => {
    ev.preventDefault();
    ev.stopPropagation();
    component.set('hidden', visible);
    Layers.setLayerData(component, { visible: !visible });
  };

  const renderChildren = useMemo(() => {
    return components.map(cmp => (
      <LayerItem
        key={cmp.getId()}
        component={cmp}
        level={level}
        draggingCmp={draggingCmp}
        dragParent={dragParent}
      />
    ));
  }, [cmpHash, level, draggingCmp, dragParent]);

  return (
    <div
      ref={layerRef}
      {...props}
      style={itemStyle}
      className={cx(
        'gjs-layer-item relative',
        level > 0 && 'pl-4',
        selected && 'bg-sky-900/50',
        isHovered && 'bg-slate-700/50'
      )}
      onMouseEnter={handleHover}
      onMouseLeave={handleLeave}
      onClick={handleSelect}
    >
      <div className="flex items-center py-1">
        <div className="mr-1 cursor-pointer" onClick={handleToggle}>
          <Icon path={mdiMenuDown} size={ICON_SIZES.layer} rotate={open ? 0 : -90} />
        </div>
        <div className="flex-grow text-ellipsis overflow-hidden whitespace-nowrap">
          {name}
        </div>
        <div className="ml-2 cursor-pointer" onClick={handleVisible}>
          <Icon path={visible ? mdiEyeOutline : mdiEyeOffOutline} size={ICON_SIZES.layer} />
        </div>
      </div>
      {open && <div className="border-l border-slate-500 ml-2">{renderChildren}</div>}
    </div>
  );
}