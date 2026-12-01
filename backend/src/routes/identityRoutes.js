const express = require('express');
const router = express.Router();
const identityController = require('../controllers/identityController');
const { requireAuth, requireAdmin } = require('../middlewares/auth');

// Public routes: Xác minh ẩn danh & Sinh bằng chứng bảo vệ quyền riêng tư
router.get('/verify-proof', identityController.verifyProof);
router.post('/generate-proof', identityController.generateProof);

// User routes (Công dân tự quản lý danh tính - SSI)
router.get('/me', requireAuth, identityController.getMyIdentity);
router.post('/', requireAuth, identityController.submitIdentity);

// Admin routes (Cán bộ thẩm định & Ký xác thực ERC-725)
router.get('/list', requireAuth, requireAdmin, identityController.listIdentities);
router.put('/verify/:idNumber', requireAuth, requireAdmin, identityController.verifyIdentity);
router.put('/reject/:idNumber', requireAuth, requireAdmin, identityController.rejectIdentity);
router.put('/revoke/:idNumber', requireAuth, requireAdmin, identityController.revokeIdentity);

// Chi tiết theo số CCCD (đặt sau các routes cố định)
router.get('/:idNumber', requireAuth, identityController.getIdentityById);

module.exports = router;
