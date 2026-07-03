import React from 'react';
import { useReactFlow, getNodesBounds, getViewportForBounds } from '@xyflow/react';
import { toPng } from 'html-to-image';
import { Camera } from 'lucide-react';

function downloadImage(dataUrl) {
  const a = document.createElement('a');
  a.setAttribute('download', 'BaseTree-Export.png');
  a.setAttribute('href', dataUrl);
  a.click();
}

export default function DownloadButton() {
  const { getNodes } = useReactFlow();

  const onClick = () => {
    const nodes = getNodes();
    if (nodes.length === 0) return;

    const nodesBounds = getNodesBounds(nodes);
    const imageWidth = nodesBounds.width + 200;
    const imageHeight = nodesBounds.height + 200;
    const viewport = getViewportForBounds(
      nodesBounds,
      imageWidth,
      imageHeight,
      0.5,
      2,
      0.1
    );

    const element = document.querySelector('.react-flow__viewport');
    if (!element) return;
    
    toPng(element, {
      backgroundColor: '#fafafa',
      width: imageWidth,
      height: imageHeight,
      style: {
        width: imageWidth,
        height: imageHeight,
        transform: `translate(${viewport.x}px, ${viewport.y}px) scale(${viewport.zoom})`,
      },
    }).then(downloadImage).catch(console.error);
  };

  return (
    <button
      onClick={onClick}
      className="w-full bg-yellow-300 hover:bg-yellow-200 text-black font-black uppercase tracking-widest px-4 py-3 border-3 border-black brutalist-shadow hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all flex items-center justify-center gap-3 text-sm mt-3 cursor-pointer"
    >
      <Camera className="w-5 h-5" strokeWidth={3} />
      Export PNG Image
    </button>
  );
}
