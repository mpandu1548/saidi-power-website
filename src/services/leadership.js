const { sequelize, TeamMember } = require('../models');

const message = `It is my pleasure to welcome you to the website of Saidi Power Company Limited and its Saidi Khola Hydropower Project.

Located on Saiti Khola in Machhapuchhre Rural Municipality, Kaski, the project is designed to generate 999 kW of clean, renewable electricity. With a gross head of 203.5 metres and a design discharge of 0.65 m³/s, it represents an important investment in Nepal’s hydropower potential.

As Nepal’s economy grows, so does the need for reliable and sustainable energy. We believe hydropower can contribute to the country’s energy security and support long-term development.

Our goal is to complete the project safely, responsibly and on schedule. We are working with our team, local communities, authorities and partners to advance construction. We recognize that cooperation and responsible environmental practices are essential to developing infrastructure that serves people for the long term.

On behalf of the company, I thank everyone who has contributed to the project for their continued effort and support. We look forward to bringing the project to completion and contributing to Nepal’s clean energy future.

Thank you for your interest in Saidi Power Company Limited and its Saiti Khola Hydropower Project.

Kushal Thapa
Chairman
Saidi Power Company Limited`;

async function migrateLeadership(transaction) {
  // Before version 3, the admin form stored Management Team as "leadership".
  await TeamMember.update({ category: 'management' }, { where: { category: 'leadership' }, transaction });
  const members = await TeamMember.findAll({ where: { name: 'Kushal Thapa' }, transaction });
  const chairman = members.find(person => person.position === 'Chairman')
    || members.find(person => person.category === 'board');
  const fields = { category: 'leadership', position: 'Chairman', order: 0, bio: message };
  if (chairman) await chairman.update(fields, { transaction });
  else await TeamMember.create({ name: 'Kushal Thapa', ...fields }, { transaction });
  await sequelize.query('PRAGMA user_version = 3', { transaction });
}

module.exports = { migrateLeadership };
