const express = require('express');
const router = express.Router();
const { getDb } = require('../db');

// POST /api/newsletter/subscribe - Subscribe email to drop alerts
router.post('/subscribe', (req, res) => {
  try {
    const db = getDb();
    const { email } = req.body;

    if (!email || !email.includes('@') || !email.includes('.')) {
      return res.status(400).json({
        success: false,
        error: 'Please provide a valid email address.'
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    if (db.type === 'sqlite') {
      const existing = db.get('SELECT id FROM newsletter_subscribers WHERE email = ?', [cleanEmail]);
      if (existing) {
        return res.json({
          success: true,
          message: 'YOU ARE ALREADY ON THE PRIORITY DROP LIST.',
          alreadySubscribed: true
        });
      }

      db.run('INSERT INTO newsletter_subscribers (email) VALUES (?)', [cleanEmail]);
    } else {
      const result = db.addSubscriber(cleanEmail);
      if (result.alreadySubscribed) {
        return res.json({
          success: true,
          message: 'YOU ARE ALREADY ON THE PRIORITY DROP LIST.',
          alreadySubscribed: true
        });
      }
    }

    res.json({
      success: true,
      message: 'ACCESS GRANTED. YOU ARE LOCKED IN FOR DROP #005.',
      email: cleanEmail
    });
  } catch (error) {
    console.error('Error subscribing to newsletter:', error);
    res.status(500).json({ success: false, error: 'Subscription failed. Try again.' });
  }
});

module.exports = router;
