const { sequelize, GalleryImage, NewsNotice } = require('../models');

// Import once so editors can change or remove these entries permanently.
async function importProject() {
  await sequelize.transaction({ type: 'IMMEDIATE' }, async transaction => {
    const [[{ user_version: version }]] = await sequelize.query('PRAGMA user_version', { transaction });
    if (version >= 1) return;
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
    await sequelize.query('PRAGMA user_version = 1', { transaction });
  });
}
module.exports = { importProject };
