import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  Check,
  CheckCircle2,
  Clock,
  Download,
  History,
  Lock,
  Pencil,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { FamilyTask, GameSaveData, ParentAISettings } from '../types/game';

interface TaskCenterModalProps {
  save: GameSaveData;
  initialTab: 'child' | 'parent';
  onChildSubmitTask: (taskId: string) => void;
  onParentApproveTask: (taskId: string, encouragement: string) => void;
  onParentRejectTask: (taskId: string) => void;
  onParentAddTask: (task: Omit<FamilyTask, 'id' | 'status'>) => void;
  onParentEditTask: (
    taskId: string,
    updates: Pick<FamilyTask, 'title' | 'description' | 'icon' | 'stars' | 'exp' | 'frequency'>,
  ) => void;
  onParentDeleteTask: (taskId: string) => void;
  onParentGrantBonus: (stars: number, exp: number, note: string) => void;
  onParentUpdateProfile: (princessName: string, newPin: string, aiSettings: ParentAISettings) => void;
  onParentFactoryReset: () => void;
  onImportBackup: (data: GameSaveData) => void;
  onClose: () => void;
}

const PRESET_ENCOURAGEMENTS = [
  '宝贝今天超级棒，爸爸妈妈为你骄傲！💖',
  '好专注呀！小雪豹都忍不住给你鼓掌啦！🐾',
  '坚持每天进步一点点，你就是最闪亮的小公主！👑',
  '太棒啦，奖励亮晶晶的雪花星钻去挑新裙子吧！✨',
];

const TASK_ICONS = ['📚', '📖', '🧹', '🎨', '🎹', '🏃‍♀️', '🌙', '🥗', '💌', '🌟'];

export const TaskCenterModal: React.FC<TaskCenterModalProps> = ({
  save,
  initialTab,
  onChildSubmitTask,
  onParentApproveTask,
  onParentRejectTask,
  onParentAddTask,
  onParentEditTask,
  onParentDeleteTask,
  onParentGrantBonus,
  onParentUpdateProfile,
  onParentFactoryReset,
  onImportBackup,
  onClose,
}) => {
  const [tab, setTab] = useState<'child' | 'parent'>(initialTab);
  const [pinUnlocked, setPinUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  // Approval encouragement input per task
  const [notesByTask, setNotesByTask] = useState<Record<string, string>>({});

  // New task form
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newIcon, setNewIcon] = useState('🌟');
  const [newStars, setNewStars] = useState(20);
  const [newExp, setNewExp] = useState(30);
  const [newFreq, setNewFreq] = useState<'daily' | 'once'>('daily');

  // Inline task editing state
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editTaskTitle, setEditTaskTitle] = useState('');
  const [editTaskDesc, setEditTaskDesc] = useState('');
  const [editTaskIcon, setEditTaskIcon] = useState('🌟');
  const [editTaskStars, setEditTaskStars] = useState(20);
  const [editTaskExp, setEditTaskExp] = useState(25);
  const [editTaskFreq, setEditTaskFreq] = useState<'daily' | 'once'>('daily');

  // Bonus form
  const [bonusStars, setBonusStars] = useState(20);
  const [bonusExp, setBonusExp] = useState(25);
  const [bonusNote, setBonusNote] = useState('今天表现超棒，额外奖励小红包！');

  // Settings form
  const [editName, setEditName] = useState(save.princessName);
  const [editPin, setEditPin] = useState(save.parentPin);
  const [aiEnabled, setAiEnabled] = useState(save.aiSettings.enabled);
  const [aiBaseUrl, setAiBaseUrl] = useState(save.aiSettings.apiBaseUrl);
  const [aiKey, setAiKey] = useState(save.aiSettings.apiKey);
  const [aiModel, setAiModel] = useState(save.aiSettings.model);
  const [settingsSavedMsg, setSettingsSavedMsg] = useState('');

  // Two-step factory reset confirmation
  const [confirmingReset, setConfirmingReset] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const pendingTasks = save.tasks.filter((t) => t.status === 'pending');
  const historyList = save.taskHistory ?? [];
  const totalHistoryStars = historyList.reduce((acc, h) => acc + h.stars, 0);
  const totalHistoryExp = historyList.reduce((acc, h) => acc + h.exp, 0);

  const handlePinCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === save.parentPin) {
      setPinUnlocked(true);
      setPinError('');
    } else {
      setPinError('密码不对哦～（初始默认密码为 1234）');
    }
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onParentAddTask({
      title: newTitle.trim(),
      description: newDesc.trim() || '认真完成任务，就能获得雪花星钻和剧情成长经验！',
      icon: newIcon,
      stars: Math.max(5, Math.min(200, Number(newStars) || 20)),
      exp: Math.max(5, Math.min(200, Number(newExp) || 25)),
      frequency: newFreq,
    });
    setNewTitle('');
    setNewDesc('');
  };

  const startEditingTask = (task: FamilyTask) => {
    setEditingTaskId(task.id);
    setEditTaskTitle(task.title);
    setEditTaskDesc(task.description);
    setEditTaskIcon(task.icon);
    setEditTaskStars(task.stars);
    setEditTaskExp(task.exp);
    setEditTaskFreq(task.frequency);
  };

  const handleSaveTaskEdit = (taskId: string) => {
    if (!editTaskTitle.trim()) return;
    onParentEditTask(taskId, {
      title: editTaskTitle.trim(),
      description: editTaskDesc.trim() || '认真完成任务，就能获得雪花星钻和剧情成长经验！',
      icon: editTaskIcon,
      stars: Math.max(5, Math.min(200, Number(editTaskStars) || 20)),
      exp: Math.max(5, Math.min(200, Number(editTaskExp) || 25)),
      frequency: editTaskFreq,
    });
    setEditingTaskId(null);
  };

  const handleExportBackup = () => {
    const blob = new Blob([JSON.stringify(save, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `雪豹小公主存档备份_${save.lastDailyResetDate}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as GameSaveData;
        if (parsed && typeof parsed.stars === 'number' && Array.isArray(parsed.unlockedIds)) {
          onImportBackup(parsed);
          setSettingsSavedMsg('✅ 存档导入成功！');
        } else {
          setSettingsSavedMsg('⚠️ 存档文件格式不正确');
        }
      } catch {
        setSettingsSavedMsg('⚠️ 无法读取该备份文件');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card modal-wide" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2>{tab === 'child' ? '✅ 今日成长任务板' : '🔐 家长中心 · 任务管理与历史记录'}</h2>
            <p className="modal-sub">
              {tab === 'child'
                ? '认真完成任务点「我完成啦」，请爸爸妈妈盖章即可获得雪花星钻 + 剧情升级经验！'
                : '在这里点赞盖章、发布或修改任务、查看宝贝历史完成记录，以及一键重置系统。'}
            </p>
          </div>
          <button type="button" className="icon-close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {/* Mode Switch Tabs */}
        <div className="mode-switch-bar">
          <button
            type="button"
            className={tab === 'child' ? 'is-active' : ''}
            onClick={() => setTab('child')}
          >
            🌟 宝贝任务板
          </button>
          <button
            type="button"
            className={tab === 'parent' ? 'is-active' : ''}
            onClick={() => setTab('parent')}
          >
            🔐 家长中心
            {pendingTasks.length > 0 && <span className="pending-dot">{pendingTasks.length}</span>}
          </button>
        </div>

        <div className="modal-body">
          {/* ================= CHILD TASK BOARD ================= */}
          {tab === 'child' && (
            <div className="task-list">
              {save.tasks.map((task) => (
                <div key={task.id} className={`task-card status-${task.status}`}>
                  <div className="task-icon">{task.icon}</div>
                  <div className="task-info">
                    <div className="task-title-row">
                      <h4>{task.title}</h4>
                      <span className="freq-tag">
                        {task.frequency === 'daily' ? '每日刷新' : '特别挑战'}
                      </span>
                    </div>
                    <p>{task.description}</p>
                    <div className="task-reward-row">
                      <span>💎 +{task.stars} 雪花星钻</span>
                      <span>⭐ +{task.exp} 成长经验</span>
                    </div>
                    {task.status === 'approved' && task.parentNote && (
                      <div className="parent-praise-inline">💌 爸妈寄语：{task.parentNote}</div>
                    )}
                  </div>

                  <div className="task-action-col">
                    {task.status === 'todo' && (
                      <button
                        type="button"
                        className="task-done-btn"
                        onClick={() => onChildSubmitTask(task.id)}
                      >
                        我完成啦！
                      </button>
                    )}
                    {task.status === 'pending' && (
                      <div className="task-pending-badge">
                        <Clock size={15} />
                        <span>等待爸妈盖章</span>
                      </div>
                    )}
                    {task.status === 'approved' && (
                      <div className="task-approved-badge">
                        <CheckCircle2 size={16} />
                        <span>已盖章领奖</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ================= PARENT PIN GATE ================= */}
          {tab === 'parent' && !pinUnlocked && (
            <form className="pin-gate" onSubmit={handlePinCheck}>
              <div className="pin-icon">
                <Lock size={30} />
              </div>
              <h3>请输入 4 位家长密码</h3>
              <p>初始默认密码为 <strong>1234</strong>（进入后可随时修改）</p>
              <input
                type="password"
                inputMode="numeric"
                maxLength={6}
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="输入密码..."
                className="pin-input"
                autoFocus
              />
              {pinError && <div className="pin-error">{pinError}</div>}
              <button type="submit" className="primary-magic-btn">
                <ShieldCheck size={17} /> 解锁家长中心
              </button>
            </form>
          )}

          {/* ================= PARENT DASHBOARD ================= */}
          {tab === 'parent' && pinUnlocked && (
            <div className="parent-dashboard">
              {/* 1. Pending Approvals */}
              <section className="parent-section">
                <h3>🏅 待家长点赞盖章 ({pendingTasks.length})</h3>
                {pendingTasks.length === 0 ? (
                  <p className="muted-tip">目前没有待确认的任务，宝贝勾选「我完成啦」后会出现在这里哦！</p>
                ) : (
                  <div className="approval-list">
                    {pendingTasks.map((task) => {
                      const note = notesByTask[task.id] ?? PRESET_ENCOURAGEMENTS[0];
                      return (
                        <div key={task.id} className="approval-card">
                          <div className="approval-head">
                            <strong>
                              {task.icon} {task.title}
                            </strong>
                            <span>
                              将发放 💎+{task.stars} · ⭐+{task.exp} EXP
                            </span>
                          </div>
                          <input
                            type="text"
                            className="praise-input"
                            value={note}
                            onChange={(e) =>
                              setNotesByTask((prev) => ({ ...prev, [task.id]: e.target.value }))
                            }
                            placeholder="写一句暖心鼓励语给宝贝..."
                          />
                          <div className="approval-btns">
                            <button
                              type="button"
                              className="approve-btn"
                              onClick={() => onParentApproveTask(task.id, note)}
                            >
                              <Sparkles size={15} /> 点赞发奖！
                            </button>
                            <button
                              type="button"
                              className="secondary-btn"
                              onClick={() => onParentRejectTask(task.id)}
                            >
                              再检查一下
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* 2. Completed Task History Log */}
              <section className="parent-section">
                <div className="section-title-row">
                  <h3>
                    <History size={16} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                    📜 宝贝完成的历史任务记录 ({historyList.length})
                  </h3>
                  <div className="history-stats-strip">
                    <span>累计领奖 💎 {totalHistoryStars}</span>
                    <span>累计成长 ⭐ {totalHistoryExp} EXP</span>
                  </div>
                </div>
                {historyList.length === 0 ? (
                  <p className="muted-tip">还没有已盖章的历史记录哦～每次点赞盖章或发红包都会永久记录在这里（即使每日任务次日刷新也不会丢）。</p>
                ) : (
                  <div className="history-list">
                    {historyList.map((entry) => (
                      <div key={entry.id} className="history-card">
                        <div className="history-card-top">
                          <div className="history-title-wrap">
                            <span className="history-icon">{entry.icon}</span>
                            <strong>{entry.title}</strong>
                            <span className={`history-type-tag type-${entry.frequency}`}>
                              {entry.frequency === 'daily'
                                ? '每日任务'
                                : entry.frequency === 'once'
                                  ? '特别挑战'
                                  : '表扬红包'}
                            </span>
                          </div>
                          <span className="history-rewards">
                            💎+{entry.stars} · ⭐+{entry.exp}
                          </span>
                        </div>
                        <div className="history-meta-row">
                          <span>🕒 盖章时间：{entry.approvedAt}</span>
                          {entry.completedAt && <span>✅ 提交时间：{entry.completedAt}</span>}
                        </div>
                        {entry.parentNote && (
                          <div className="history-note">💌 爸妈寄语：{entry.parentNote}</div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* 3. Publish, Edit & Manage Tasks */}
              <section className="parent-section">
                <h3>📝 发布新任务 & 修改/管理任务列表</h3>
                <form className="new-task-form" onSubmit={handleAddTask}>
                  <div className="icon-picker-row">
                    {TASK_ICONS.map((ic) => (
                      <button
                        key={ic}
                        type="button"
                        className={newIcon === ic ? 'is-active' : ''}
                        onClick={() => setNewIcon(ic)}
                      >
                        {ic}
                      </button>
                    ))}
                  </div>
                  <div className="inline-form-grid">
                    <label className="span-2">
                      任务名称
                      <input
                        type="text"
                        required
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        placeholder="例如：背诵一首古诗 / 帮妈妈洗水果"
                      />
                    </label>
                    <label className="span-2">
                      任务说明（可选）
                      <input
                        type="text"
                        value={newDesc}
                        onChange={(e) => setNewDesc(e.target.value)}
                        placeholder="给宝贝一点小提示或鼓励"
                      />
                    </label>
                    <label>
                      奖励星钻
                      <input
                        type="number"
                        min={5}
                        max={200}
                        value={newStars}
                        onChange={(e) => setNewStars(Number(e.target.value))}
                      />
                    </label>
                    <label>
                      成长经验
                      <input
                        type="number"
                        min={5}
                        max={200}
                        value={newExp}
                        onChange={(e) => setNewExp(Number(e.target.value))}
                      />
                    </label>
                    <label>
                      任务类型
                      <select value={newFreq} onChange={(e) => setNewFreq(e.target.value as 'daily' | 'once')}>
                        <option value="daily">每日自动刷新</option>
                        <option value="once">一次性特别挑战</option>
                      </select>
                    </label>
                    <div className="form-submit-align">
                      <button type="submit" className="primary-magic-btn">
                        <Plus size={16} /> 发布任务
                      </button>
                    </div>
                  </div>
                </form>

                <div className="manage-task-list">
                  {save.tasks.map((t) => {
                    const isEditing = editingTaskId === t.id;
                    if (isEditing) {
                      return (
                        <div key={t.id} className="edit-task-box">
                          <div className="icon-picker-row">
                            {TASK_ICONS.map((ic) => (
                              <button
                                key={ic}
                                type="button"
                                className={editTaskIcon === ic ? 'is-active' : ''}
                                onClick={() => setEditTaskIcon(ic)}
                              >
                                {ic}
                              </button>
                            ))}
                          </div>
                          <div className="inline-form-grid">
                            <label className="span-2">
                              修改任务名称
                              <input
                                type="text"
                                value={editTaskTitle}
                                onChange={(e) => setEditTaskTitle(e.target.value)}
                              />
                            </label>
                            <label className="span-2">
                              修改任务说明
                              <input
                                type="text"
                                value={editTaskDesc}
                                onChange={(e) => setEditTaskDesc(e.target.value)}
                              />
                            </label>
                            <label>
                              奖励星钻
                              <input
                                type="number"
                                min={5}
                                max={200}
                                value={editTaskStars}
                                onChange={(e) => setEditTaskStars(Number(e.target.value))}
                              />
                            </label>
                            <label>
                              成长经验
                              <input
                                type="number"
                                min={5}
                                max={200}
                                value={editTaskExp}
                                onChange={(e) => setEditTaskExp(Number(e.target.value))}
                              />
                            </label>
                            <label className="span-2">
                              任务类型
                              <select
                                value={editTaskFreq}
                                onChange={(e) => setEditTaskFreq(e.target.value as 'daily' | 'once')}
                              >
                                <option value="daily">每日自动刷新</option>
                                <option value="once">一次性特别挑战</option>
                              </select>
                            </label>
                          </div>
                          <div className="edit-task-actions">
                            <button
                              type="button"
                              className="approve-btn"
                              onClick={() => handleSaveTaskEdit(t.id)}
                            >
                              <Check size={15} /> 保存修改
                            </button>
                            <button
                              type="button"
                              className="secondary-btn"
                              onClick={() => setEditingTaskId(null)}
                            >
                              取消
                            </button>
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div key={t.id} className="manage-task-row">
                        <div className="manage-task-text">
                          <strong>
                            {t.icon} {t.title}
                          </strong>
                          <span>
                            {t.frequency === 'daily' ? '每日刷新' : '一次挑战'} · 💎{t.stars} / ⭐{t.exp}
                          </span>
                        </div>
                        <div className="manage-task-btns">
                          <button
                            type="button"
                            className="mini-icon-btn"
                            title="修改任务"
                            onClick={() => startEditingTask(t)}
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            className="mini-icon-btn danger"
                            title="删除任务"
                            onClick={() => onParentDeleteTask(t.id)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* 4. Quick Bonus Reward */}
              <section className="parent-section">
                <h3>🎁 临时表扬发红包（直接发星钻与经验）</h3>
                <div className="inline-form-grid">
                  <label>
                    星钻数量
                    <input
                      type="number"
                      min={5}
                      max={300}
                      value={bonusStars}
                      onChange={(e) => setBonusStars(Number(e.target.value))}
                    />
                  </label>
                  <label>
                    成长经验
                    <input
                      type="number"
                      min={0}
                      max={300}
                      value={bonusExp}
                      onChange={(e) => setBonusExp(Number(e.target.value))}
                    />
                  </label>
                  <label className="span-2">
                    表扬评语
                    <input
                      type="text"
                      value={bonusNote}
                      onChange={(e) => setBonusNote(e.target.value)}
                    />
                  </label>
                </div>
                <button
                  type="button"
                  className="approve-btn"
                  onClick={() => onParentGrantBonus(bonusStars, bonusExp, bonusNote)}
                >
                  <Sparkles size={15} /> 立即发放表扬奖励
                </button>
              </section>

              {/* 5. Princess Name, PIN, Optional AI Chat & Backup */}
              <section className="parent-section">
                <h3>⚙️ 个性化设置 · 存档备份 · 系统重置</h3>
                <div className="inline-form-grid">
                  <label>
                    小公主名字
                    <input
                      type="text"
                      maxLength={10}
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                    />
                  </label>
                  <label>
                    家长密码（4~6位）
                    <input
                      type="text"
                      maxLength={6}
                      value={editPin}
                      onChange={(e) => setEditPin(e.target.value)}
                    />
                  </label>
                </div>

                <div className="ai-config-box">
                  <label className="checkbox-row">
                    <input
                      type="checkbox"
                      checked={aiEnabled}
                      onChange={(e) => setAiEnabled(e.target.checked)}
                    />
                    <Bot size={16} />
                    <span>自定义大模型接口覆盖（不填时已自动使用项目根目录 deepseek.json 的 Key）</span>
                  </label>
                  {aiEnabled && (
                    <div className="inline-form-grid" style={{ marginTop: 10 }}>
                      <label className="span-2">
                        API Base URL（兼容 OpenAI / DeepSeek）
                        <input
                          type="text"
                          value={aiBaseUrl}
                          onChange={(e) => setAiBaseUrl(e.target.value)}
                          placeholder="https://api.deepseek.com/v1"
                        />
                      </label>
                      <label>
                        模型名称
                        <input
                          type="text"
                          value={aiModel}
                          onChange={(e) => setAiModel(e.target.value)}
                          placeholder="deepseek-chat"
                        />
                      </label>
                      <label>
                        自定义 API Key（留空则使用 deepseek.json）
                        <input
                          type="password"
                          value={aiKey}
                          onChange={(e) => setAiKey(e.target.value)}
                          placeholder="留空默认读 deepseek.json"
                        />
                      </label>
                    </div>
                  )}
                </div>

                <div className="settings-actions-row">
                  <button
                    type="button"
                    className="primary-magic-btn"
                    onClick={() => {
                      onParentUpdateProfile(editName.trim() || '蒂尔', editPin.trim() || '1234', {
                        enabled: aiEnabled,
                        apiBaseUrl: aiBaseUrl.trim(),
                        apiKey: aiKey.trim(),
                        model: aiModel.trim() || 'deepseek-chat',
                      });
                      setSettingsSavedMsg('✅ 设置已保存！');
                    }}
                  >
                    保存设置
                  </button>
                  <button type="button" className="secondary-btn" onClick={handleExportBackup}>
                    <Download size={15} /> 导出 JSON 存档
                  </button>
                  <button
                    type="button"
                    className="secondary-btn"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload size={15} /> 导入备份
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/json"
                    style={{ display: 'none' }}
                    onChange={handleImportFile}
                  />
                </div>
                {settingsSavedMsg && <p className="saved-toast">{settingsSavedMsg}</p>}

                {/* Safe 2-Step Factory Reset Zone */}
                <div className="danger-reset-zone">
                  {!confirmingReset ? (
                    <div className="danger-reset-row">
                      <div>
                        <strong>🔄 初始化系统</strong>
                        <p>将星钻、已解锁衣橱、剧情等级、任务与历史记录、聊天记忆本和相册全部恢复为全新初始状态。</p>
                      </div>
                      <button
                        type="button"
                        className="danger-reset-btn"
                        onClick={() => setConfirmingReset(true)}
                      >
                        <RotateCcw size={15} /> 一键重置到初始化系统
                      </button>
                    </div>
                  ) : (
                    <div className="danger-confirm-box">
                      <div className="danger-confirm-title">
                        <AlertTriangle size={18} />
                        <strong>确定要彻底重置到初始状态吗？</strong>
                      </div>
                      <p>
                        此操作会清空所有已赚取的雪花星钻、解锁的裙子、升级进度、宝贝历史任务记录、相册和蒂尔的长期记忆本（建议先点上方「导出 JSON 存档」留个备份）。
                      </p>
                      <div className="danger-confirm-btns">
                        <button
                          type="button"
                          className="danger-reset-btn solid"
                          onClick={() => {
                            setConfirmingReset(false);
                            onParentFactoryReset();
                          }}
                        >
                          <RotateCcw size={15} /> 确认彻底重置
                        </button>
                        <button
                          type="button"
                          className="secondary-btn"
                          onClick={() => setConfirmingReset(false)}
                        >
                          取消，保留当前进度
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </section>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
