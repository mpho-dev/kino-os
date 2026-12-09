import { FileText, FolderInput, Trash2 } from 'lucide-react';
import { FileFolder, OSFile, SurfaceStyle, TextSize } from '../../types/os';

const FOLDERS: ('All' | FileFolder)[] = [
  'All',
  'Documents',
  'Notes',
  'Receipts',
  'Archive',
];

const TARGET_FOLDERS: FileFolder[] = [
  'Documents',
  'Notes',
  'Receipts',
  'Archive',
];

interface FilesAppProps {
  files: OSFile[];
  selectedFolder: 'All' | FileFolder;
  activeFileId: string | null;
  focusIndex: number;
  textSize: TextSize;
  surfaceStyle: SurfaceStyle;
  highContrast: boolean;
  onSelectFolder: (folder: 'All' | FileFolder) => void;
  onOpenFile: (fileId: string) => void;
  onFocusChange: (idx: number) => void;
  onMoveFile: (fileId: string, folder: FileFolder) => void;
  onDeleteFile: (fileId: string) => void;
}

export function FilesApp({
  files,
  selectedFolder,
  activeFileId,
  focusIndex,
  textSize,
  surfaceStyle,
  highContrast,
  onSelectFolder,
  onOpenFile,
  onFocusChange,
  onMoveFile,
  onDeleteFile,
}: FilesAppProps) {
  const isOutlined = surfaceStyle === 'outlined' || highContrast;
  const activeFile = files.find((f) => f.id === activeFileId) ?? null;
  const visibleFiles =
    selectedFolder === 'All'
      ? files
      : files.filter((f) => f.folder === selectedFolder);

  const labelSize =
    textSize === 'xlarge'
      ? 'text-[14px]'
      : textSize === 'large'
        ? 'text-[13px]'
        : 'text-[12px]';

  if (activeFile) {
    return (
      <div className="flex flex-col h-full px-3.5 pt-2.5 pb-2">
        <div
          className={`pb-2 border-b ${
            highContrast
              ? 'border-[#141918] dark:border-[#E8EEEC]'
              : 'border-[#DDE3E0] dark:border-[#242D2B]'
          }`}
        >
          <div className="text-[13px] font-semibold text-[#141918] dark:text-[#E8EEEC] break-all">
            {activeFile.name}
          </div>
          <div className="mt-0.5 text-[10.5px] text-[#5B6864] dark:text-[#8E9C98] tabular-nums">
            {activeFile.folder} · {activeFile.sizeLabel} · {activeFile.updatedAt}
          </div>
        </div>

        <div
          className={`flex-1 py-2.5 overflow-y-auto kino-scroll leading-relaxed text-[#242D2B] dark:text-[#D8E2DF] ${labelSize}`}
        >
          {activeFile.content}
        </div>

        <div className="pt-2 border-t border-[#DDE3E0] dark:border-[#242D2B] space-y-1.5">
          <div className="flex items-center gap-1 text-[10px] text-[#5B6864] dark:text-[#8E9C98]">
            <FolderInput className="w-3 h-3" />
            <span>Move to folder</span>
          </div>
          <div className="grid grid-cols-2 gap-1">
            {TARGET_FOLDERS.map((folder) => {
              const current = activeFile.folder === folder;
              return (
                <button
                  key={folder}
                  type="button"
                  disabled={current}
                  onClick={() => onMoveFile(activeFile.id, folder)}
                  className={`px-2 py-1 rounded-lg text-[10.5px] font-medium transition-colors ${
                    current
                      ? 'bg-[var(--kino-accent)] text-[var(--kino-on-accent)]'
                      : 'bg-[#EDF1EF] text-[#141918] dark:bg-[#1B2220] dark:text-[#E8EEEC] hover:bg-[var(--kino-container)] hover:text-[var(--kino-on-container)]'
                  }`}
                >
                  {folder}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => onDeleteFile(activeFile.id)}
            className="w-full py-1.5 rounded-lg text-[11px] font-medium text-[#B3261E] dark:text-[#F2B8B5] hover:bg-[#B3261E]/10 flex items-center justify-center gap-1"
          >
            <Trash2 className="w-3 h-3" />
            <span>Delete file</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full px-3 pt-2.5 pb-1">
      <div className="flex items-baseline justify-between px-1 pb-1.5">
        <h2 className="text-[14px] font-semibold text-[#141918] dark:text-[#E8EEEC]">
          Files
        </h2>
        <span className="text-[10.5px] tabular-nums text-[#5B6864] dark:text-[#8E9C98]">
          {visibleFiles.length}
        </span>
      </div>

      <div
        className={`flex items-center gap-1 pb-2 border-b overflow-x-auto kino-scroll ${
          highContrast
            ? 'border-[#141918] dark:border-[#E8EEEC]'
            : 'border-[#DDE3E0] dark:border-[#242D2B]'
        }`}
      >
        {FOLDERS.map((folder) => {
          const active = selectedFolder === folder;
          return (
            <button
              key={folder}
              type="button"
              onClick={() => onSelectFolder(folder)}
              className={`px-2 py-1 rounded-lg text-[10.5px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'bg-[var(--kino-accent)] text-[var(--kino-on-accent)]'
                  : 'text-[#4E5A57] dark:text-[#9AA8A4] hover:bg-[#EDF1EF] dark:hover:bg-[#1B2220]'
              }`}
            >
              {folder}
            </button>
          );
        })}
      </div>

      <div className="flex-1 py-1.5 space-y-1.5 overflow-y-auto kino-scroll">
        {visibleFiles.length === 0 ? (
          <div className="py-10 text-center text-[11.5px] text-[#5B6864] dark:text-[#8E9C98]">
            Folder is empty.
          </div>
        ) : (
          visibleFiles.map((file, idx) => {
            const focused = idx === focusIndex;
            return (
              <button
                key={file.id}
                type="button"
                onMouseEnter={() => onFocusChange(idx)}
                onClick={() => onOpenFile(file.id)}
                className={`w-full text-left px-2.5 py-2 rounded-xl transition-colors flex items-start gap-2 ${
                  focused
                    ? isOutlined
                      ? 'bg-[var(--kino-accent)] text-[var(--kino-on-accent)]'
                      : 'bg-[var(--kino-container)] text-[var(--kino-on-container)]'
                    : isOutlined
                      ? 'border border-[#CFD7D3] dark:border-[#2B3633]'
                      : 'hover:bg-[#EDF1EF] dark:hover:bg-[#1B2220]'
                }`}
              >
                <FileText className="w-3.5 h-3.5 mt-0.5 shrink-0 opacity-80" />
                <div className="min-w-0 flex-1">
                  <div className={`font-medium truncate ${labelSize}`}>
                    {file.name}
                  </div>
                  <div
                    className={`text-[10px] tabular-nums truncate ${
                      focused ? 'opacity-85' : 'text-[#5B6864] dark:text-[#8E9C98]'
                    }`}
                  >
                    {file.folder} · {file.sizeLabel} · {file.updatedAt}
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
