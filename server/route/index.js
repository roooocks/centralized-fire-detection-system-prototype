// routes 폴더는 파일 이름 그 자체로 prefix 역할을 한다. (실제론 server.js에서 건드리긴 해야한다.)
// 만약 여기가 user.js라면 / 부분은 실제로 사용할 때 /user 방식으로 사용하게 된다.
// 심화로 들어가게 된다면, routes/user/ 안에 profile, auth, index 이런식으로 또 파일을 쪼갤 수 있다.

const express = require('express');
const router = express.Router();

const authRouter = require('./auth.route');
const floorRouter = require('./floor.route');
const sensorRouter = require('./sensor.route');
const { signToken } = require('../utils/jwt');

router.get('/', (req, res) => {
  res.json({ status: 'ok' });
});
router.use('/auth', authRouter);
router.use('/floor', floorRouter);
router.use('/sensor', sensorRouter);

// const accessToken = signToken({
//   id: "1",
//   userId: "admin",
// });
// console.log(accessToken);

module.exports = router;
