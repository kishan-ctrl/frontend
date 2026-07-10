import { X, Download, Copy } from 'lucide-react';
import toast from 'react-hot-toast';

const QRModal = ({ name, qrCode, slug, onClose }) => {
  if (!qrCode) return null;

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = qrCode;
    link.download = `qr-${slug}.png`;
    link.click();
    toast.success('QR code downloaded');
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(qrCode);
    toast.success('QR code URL copied');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-sm bg-[#1e2235] rounded-lg shadow-xl border border-[#2d3154]">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#2d3154]">
          <h2 className="text-base font-semibold text-white">{name} - QR Code</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-[#2d3154] text-gray-400 hover:text-gray-300">
            <X size={18} />
          </button>
        </div>

        <div className="px-6 py-6 flex flex-col items-center gap-4">
          <div className="p-4 bg-white rounded-lg">
            <img src={qrCode} alt="QR Code" className="w-64 h-64" />
          </div>

          <div className="w-full text-center">
            <p className="text-xs text-gray-400 mb-1">Menu Slug</p>
            <code className="text-sm text-orange-400 font-mono bg-[#252f45] px-3 py-1 rounded inline-block">
              {slug}
            </code>
          </div>

          <div className="w-full flex gap-2">
            <button
              onClick={handleDownload}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
            >
              <Download size={16} />
              Download
            </button>
            <button
              onClick={handleCopy}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-[#2d3154] text-gray-300 rounded-lg hover:bg-[#3d4270] transition-colors"
            >
              <Copy size={16} />
              Copy URL
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QRModal;
