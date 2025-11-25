
/*db_Schema.sql*/
-- This makes sure that foreign_key constraints are observed and that errors will be thrown for violations
PRAGMA foreign_keys=ON;

BEGIN TRANSACTION;

-- Create your tables with SQL commands here (watch out for slight syntactical differences with SQLite vs MySQL)

CREATE TABLE IF NOT EXISTS users (
    user_id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_name TEXT NOT NULL,
    user_is_author INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS blog (
    blog_id INTEGER PRIMARY KEY AUTOINCREMENT,
    blog_title TEXT NOT NULL,
    blog_author TEXT NOT NULL,
    user_id INT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(user_id)
);
CREATE TABLE IF NOT EXISTS email_accounts (
    email_account_id INTEGER PRIMARY KEY AUTOINCREMENT,
    email_address TEXT NOT NULL,
    user_id  INT, --the user that the email account belongs to
    FOREIGN KEY (user_id) REFERENCES users(user_id)
);

CREATE TABLE IF NOT EXISTS articles (
    article_id INTEGER PRIMARY KEY AUTOINCREMENT,
    article_heading TEXT NOT NULL,
    article_body TEXT NOT NULL,
    article_date_creadted DATETIME NOT NULL,
    article_date_last_edited DATETIME,
    article_date_published DATETIME ,
    article_published INTEGER DEFAULT 0,
    article_views INTEGER DEFAULT 0,
    article_likes INTEGER DEFAULT 0,
    article_dislike INTEGER DEFAULT 0,
    user_id  INT, --the user that the article belongs to
    article_author TEXT NOT NULL,
    blog_id INT,
    FOREIGN KEY (user_id) REFERENCES users(user_id)
);
CREATE TABLE IF NOT EXISTS comments (
    comment_id INTEGER PRIMARY KEY AUTOINCREMENT,
    comment_body TEXT NOT NULL,
    comment_date DATETIME NOT NULL,
    comment_likes INTEGER DEFAULT 0,
    comment_dislikes INTEGER DEFAULT 0,
    comment_name TEXT NOT NULL,
    article_id  INT, --the article that the comment belongs to
    user_id  INT,
    FOREIGN KEY (user_id) REFERENCES users(user_id)
    );
CREATE TABLE IF NOT EXISTS likes(
    like_id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INT,
    article_id INT,
    FOREIGN KEY (user_id) REFERENCES users(user_id)
);
CREATE TABLE IF NOT EXISTS Dislikes(
    dislike_id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INT,
    article_id INT,
    FOREIGN KEY (user_id) REFERENCES users(user_id)
);
CREATE TABLE IF NOT EXISTS Commentlikes(
    like_id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INT,
    comment_id INT,
    article_id INT,
    FOREIGN KEY (user_id) REFERENCES users(user_id)
);
CREATE TABLE IF NOT EXISTS Commentdislikes(
    dislike_id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INT,
    comment_id INT,
    article_id INT,
    FOREIGN KEY (user_id) REFERENCES users(user_id)
);


-- Insert default data (if necessary here)

-- Set up three users
INSERT INTO users ('user_name') VALUES ('Guest');
INSERT INTO users ('user_name','user_is_author') VALUES ('Simon Star',1);
INSERT INTO users ('user_name') VALUES ('Dianne Dean');
INSERT INTO users ('user_name') VALUES ('Harry Hilbert');

INSERT INTO blog ('blog_title','user_id', 'blog_author')   VALUES    ('DEFUALT'   , 2 ,  'Simon Star'  );

-- Give Simon two email addresses and Diane one, but Harry has none
INSERT INTO email_accounts ('email_address', 'user_id') VALUES ('simon@gmail.com', 1); 
INSERT INTO email_accounts ('email_address', 'user_id') VALUES ('simon@hotmail.com', 1); 
INSERT INTO email_accounts ('email_address', 'user_id') VALUES ('dianne@yahoo.co.uk', 2); 

INSERT INTO articles ('article_heading','article_body','article_date_creadted',"article_date_last_edited","article_date_published","article_published", 'user_id','article_author' ,'blog_id')   VALUES    ('Test heading'   ,   'test body' ,   DATETIME('now'), DATETIME('now'), DATETIME('now') ,1,   2   ,   'Simon Star',1);
INSERT INTO articles ('article_heading','article_body','article_date_creadted','user_id','article_author','blog_id')    VALUES    ('Test heading'   ,   'test body' ,   DATETIME('now') ,   2   ,   'Simon Star',1);
INSERT INTO articles ('article_heading','article_body','article_date_creadted', 'user_id','article_author','blog_id')   VALUES    ('Test heading'   ,   'test body' ,   DATETIME('now') ,   2   ,   'Simon Star',1);
INSERT INTO articles ('article_heading','article_body','article_date_creadted','user_id', 'article_author','blog_id')   VALUES    ('Test heading'   ,   'test body' ,   DATETIME('now') ,   2   ,   'Simon Star',1);
COMMIT;

