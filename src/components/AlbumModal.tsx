import React from 'react';
import { Download, Trash2, X, Camera } from 'lucide-react';
import { SavedPhoto } from '../types/game';

interface AlbumModalProps {
  photos: SavedPhoto[];
  onClose: () => void;
  onDeletePhoto: (id: string) => void;
}

export const AlbumModal: React.FC<AlbumModalProps> = ({ photos, onClose, onDeletePhoto }) => {
  const handleDownload = (photo: SavedPhoto) => {
    const a = document.createElement('a');
    a.href = photo.dataUrl;
    a.download = `${photo.title}_${photo.createdAt.replace(/[/: ]/g, '-')}.jpg`;
    a.click();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card modal-wide" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2>📸 公主星光相册</h2>
            <p className="modal-sub">这里珍藏着你为小雪豹搭配的每一张专属漫画封面卡！</p>
          </div>
          <button type="button" className="icon-close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          {photos.length === 0 ? (
            <div className="empty-box">
              <Camera size={42} />
              <p>相册里还没有封面卡哦～</p>
              <span>搭配好漂亮裙子后，点击舞台右上角「📸 拍封面卡」就能生成专属公主卡片！</span>
            </div>
          ) : (
            <div className="album-grid">
              {photos.map((p) => (
                <div key={p.id} className="album-card">
                  <img src={p.dataUrl} alt={p.title} />
                  <div className="album-card-footer">
                    <div>
                      <strong>{p.title}</strong>
                      <span>{p.createdAt}</span>
                    </div>
                    <div className="album-card-actions">
                      <button
                        type="button"
                        className="mini-icon-btn"
                        title="下载高清卡片"
                        onClick={() => handleDownload(p)}
                      >
                        <Download size={15} />
                      </button>
                      <button
                        type="button"
                        className="mini-icon-btn danger"
                        title="删除卡片"
                        onClick={() => onDeletePhoto(p.id)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
