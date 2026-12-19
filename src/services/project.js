const { sequelize, GalleryImage, NewsNotice, TeamMember } = require('../models');

const { migrateLeadership } = require('./leadership');

// Import once so editors can change or remove these entries permanently.
async function importProject() {
  await sequelize.transaction({ type: 'IMMEDIATE' }, async transaction => {
    const [[{ user_version: version }]] = await sequelize.query('PRAGMA user_version', { transaction });
    if (version >= 3) return;
    if (version === 2) return migrateLeadership(transaction);
    if (version < 1) {
      const photos = [
        ['powerhouse', 'Saidi Khola powerhouse at Saiti Ghatta'],
        ['turbines', 'Turbines and generators inside the powerhouse'],
        ['controls', 'Electrical control panels'],
        ['waterway', 'Water flowing through the project channel'],
      ];
      await GalleryImage.bulkCreate(photos.map(([file, title], order) => ({
        title, order, image: `project/${file}.jpg`, createdAt: new Date(),
      })), { transaction });
      await NewsNotice.create({
        title: 'Saidi Khola construction update for July 2024',
        content: 'The July 2024 progress report records completion of the powerhouse structure and intake works at Saidi Khola. Crews also installed the steel penstock and four gate frames at the headworks. Stone-filled wire baskets protect the intake and sections of the access road from high river flows during the monsoon.',
        image: 'project/controls.jpg', publishedDate: '2024-07-25', createdAt: new Date(),
      }, { transaction });
    }

    // The former Saidi site listed board membership separately from executive roles.
    const people = [
      ['Gregory Dajer', 'Director', 'board'],
      ['Luciano Moccia', 'Director', 'board'],
      ['Kushal Thapa', 'Director', 'board'],
      ['Kushal Thapa', 'Managing Director', 'leadership'],
      ['Anish Gautam', 'Financial Manager', 'leadership'],
      ['Er. Pratap Paudel', 'Production Manager', 'leadership'],
    ];
    for (const [order, [name, position, category]] of people.entries()) {
      await TeamMember.findOrCreate({ where: { name, category }, defaults: { position, order }, transaction });
    }
    const archive = [
      ['hillside', 'The Saidi Khola powerhouse below the hills of Kaski'],
      ['team', 'The Saidi Power team outside the powerhouse'],
      ['control-room', 'Switchgear in the Saidi Khola control room'],
      ['operator', 'An operator checking the generator controls'],
    ];
    await GalleryImage.bulkCreate(archive.map(([file, title], index) => ({
      title, order: index + 4, image: `project/${file}.jpg`, createdAt: new Date(),
    })), { transaction });
    await migrateLeadership(transaction);
  });
}
module.exports = { importProject };
