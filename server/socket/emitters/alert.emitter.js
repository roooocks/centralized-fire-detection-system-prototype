// 서버 > 프론트
// controller에서도 여기만 호출하면 된다.

function emitFireAlert(io, data) {
  io.emit('fire:alert', data);
}

module.exports = {
  emitFireAlert,
};
