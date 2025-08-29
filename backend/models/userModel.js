import db from '../config/db.js';

export const findById = (id) => {
  return new Promise((resolve, reject) => {
    db.get(
      'SELECT id, nombre, email FROM usuarios WHERE id = ?',
      [id],
      (err, row) => {
        if (err) reject(err);
        resolve(row);
      }
    );
  });
};

export const listUsers = () => {
  return new Promise((resolve, reject) => {
    db.all(
      'SELECT id, nombre, email FROM usuarios',
      [],
      (err, rows) => {
        if (err) reject(err);
        resolve(rows);
      }
    );
  });
};