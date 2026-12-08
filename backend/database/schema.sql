-- Schéma MailBoX (exécuté automatiquement au démarrage du serveur)
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nom VARCHAR(100) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  mot_de_passe VARCHAR(255) NOT NULL,
  date_inscription DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS sessions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  jeton CHAR(64) NOT NULL UNIQUE,
  date_expiration DATETIME NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Chaque message existe en une copie par propriétaire :
-- une copie "sent" pour l'expéditeur, une copie "inbox" pour le destinataire, ou un "draft".
CREATE TABLE IF NOT EXISTS messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  owner_id INT NOT NULL,
  dossier ENUM('inbox','sent','draft') NOT NULL,
  sender_id INT NOT NULL,
  recipient_id INT NULL,
  recipient_email VARCHAR(190) NOT NULL DEFAULT '',
  objet VARCHAR(255) NOT NULL DEFAULT '',
  contenu TEXT NOT NULL,
  date_envoi DATETIME NOT NULL,
  lu TINYINT(1) NOT NULL DEFAULT 0,
  favori TINYINT(1) NOT NULL DEFAULT 0,
  epingle TINYINT(1) NOT NULL DEFAULT 0,
  archive TINYINT(1) NOT NULL DEFAULT 0,
  supprime_le DATETIME NULL,
  FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (recipient_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_owner_dossier (owner_id, dossier, supprime_le)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
