const formatTime = date => {
  const year = date.getFullYear()
  const month = date.getMonth() + 1
  const day = date.getDate()
  const hour = date.getHours()
  const minute = date.getMinutes()
  const second = date.getSeconds()

  return `${[year, month, day].map(formatNumber).join('/')} ${[hour, minute, second].map(formatNumber).join(':')}`
}

const formatNumber = n => {
  n = n.toString()
  return n[1] ? n : `0${n}`
}

// 抽签微动效：快速轮播候选文字、先快后慢减速，最后定格到结果
// ctx 上会挂 _rollTimer 作为进行中标记，滚动未结束时再次调用会被忽略
function rollPick(ctx, pool, result, onTick, onDone) {
  if (ctx._rollTimer) return false;

  // 去重后的候选池（保持原顺序）
  const candidates = [];
  (pool || []).forEach(item => {
    if (item && candidates.indexOf(item) === -1) {
      candidates.push(item);
    }
  });

  // 只有一个候选时没有滚动必要，直接定格
  if (candidates.length <= 1) {
    onTick(result);
    if (onDone) onDone();
    return true;
  }

  // 滚动节奏（毫秒）：先快后慢，总时长约 0.8s
  const delays = [45, 45, 50, 55, 60, 70, 85, 100, 125, 150];
  let step = 0;
  let last = '';

  const nextCandidate = () => {
    let next = candidates[Math.floor(Math.random() * candidates.length)];
    if (next === last) {
      next = candidates[(candidates.indexOf(next) + 1) % candidates.length];
    }
    last = next;
    return next;
  };

  const run = () => {
    if (step >= delays.length) {
      ctx._rollTimer = null;
      onTick(result);
      if (onDone) onDone();
      return;
    }
    onTick(nextCandidate());
    const delay = delays[step];
    step += 1;
    ctx._rollTimer = setTimeout(run, delay);
  };

  run();
  return true;
}

// 组件销毁时清理未完成的滚动定时器
function stopRoll(ctx) {
  if (ctx._rollTimer) {
    clearTimeout(ctx._rollTimer);
    ctx._rollTimer = null;
  }
}

module.exports = {
  formatTime,
  rollPick,
  stopRoll
}
