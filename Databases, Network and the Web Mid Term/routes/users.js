/**
 * users.js
 * These are example routes for user management
 * This shows how to correctly structure your routes for the project
 * and the suggested pattern for retrieving data by executing queries
 *
 * NB. it's better NOT to use arrow functions for callbacks with the SQLite library
* 
 */

const express = require("express");
const router = express.Router();
//just sets the current users for the session
var currentUserId =2;
var currentArticle;
var currentBlog;
//just sets the current users for the session
function restrictAccessToAuthors(req, res, next) {
    if(currentUserId!= null)
    {
        const query = "SELECT user_is_author FROM users WHERE user_id = ?";
        global.db.get(query, [currentUserId], (err, user) => {
            
            if (user.user_is_author === 1) {
                next();
            } else {
                res.status(403).send('Unauthorized Access');
            }
        });
    }
    
}

/**
 * @desc Set the current user based on input username
 * Authenticate user and set session
 */
router.post("/set-user", (req, res, next) => {
    const tempId = req.body.user_id;
    const query2 ="SELECT blog_id FROM blog WHERE user_id = ?"
    global.db.get(query2, [tempId], (err, user) => {
        if (err) 
        {
            next(err);
        } 
        else if(user === undefined)
        {

        }
        else
        {
            currentBlog = user.blog_id;
        }
    });  

    // Example: Fetch user from database based on user_name (assuming synchronous operation)
    const query = "SELECT user_is_author FROM users WHERE user_id = ?";
    global.db.get(query, [tempId], (err, user) => {
        
        if (err) {
            next(err); // Handle database error
        } else if (user === undefined) {
            res.render("MainHomePage.ejs", { error: "User not found" });
        } else{
            // Set user information in session or other authentication method
            const tmepCurrentUserId = req.body.user_id;
            currentUserId= tmepCurrentUserId;
            res.redirect('/'); 
        }
    });
                           
});
router.post('/selectblog',(req,res, next)=>{
    const usersRequestedBlog = req.body.blog_id;
    currentBlog = usersRequestedBlog;
    res.redirect('/');

});


/**
 * @desc Display all the users
 */
router.get("/list-users", (req, res, next) => {
    // Define the query
    query = "SELECT * FROM users"

    // Execute the query and render the page with the results
    global.db.all(query, 
        function (err, rows) {
            
            if (err) {
                next(err); //send the error on to the error handler
            } else {
                res.json(rows); // render page as simple json
            }
        }
    );
});

/**
 * @desc Displays a page with a form for creating a user record
 */
router.get("/add-user", (req, res) => {
    res.render("add-user.ejs");
});






/**Displays the author home page*/
router.get("/AuthorHomePage",restrictAccessToAuthors, (req, res, next) => {
    const query = "SELECT * FROM articles WHERE user_id =? AND blog_id=?;";
    const query_parameters=[currentUserId,currentBlog];
    global.db.all(query,query_parameters, (err,article) => {
        if (err) 
        {
        next(err); //send the error on to the error handler
        } 
        else 
        {
            const query2 = "SELECT * FROM users WHERE user_id =?;";
            const query2_parameters=[currentUserId];
            global.db.get(query2,query2_parameters, (err,user) => {
                if (err) 
                {
                next(err); //send the error on to the error handler
                } 
                else 
                {
                    res.render("AuthorHomePage.ejs", {article:article,user:user});
                }
            });
        }
    });
    
    
});


router.post("/deletearticle", (req, res, next) =>{
    const articleID = req.body.article_id3;
    currentArticle = articleID;
    const query = "DELETE FROM Commentlikes WHERE article_id =?;";
    global.db.run(query, [currentArticle], (err) => {
        if (err)
        {
            next(err);
        }
        const query2 = "DELETE FROM Commentdislikes WHERE article_id =?;";
        global.db.run(query, [currentArticle], (err) => {
            if (err)
            {
                next(err);
            }
            const query3 = "DELETE FROM Comments WHERE article_id =?;";
            global.db.run(query3, [currentArticle], (err) => {
                if (err)
                {
                    next(err);
                }
                /**Removes the user from the dislikes database*/
                const query4 = "DELETE FROM Dislikes WHERE article_id = ?;";
                const query4_parameters =[currentArticle];
                global.db.run(query4, query4_parameters, (err) => {
                    if (err)
                    {
                        next(err);
                    }
                    /**Removes the user from the likes database*/
                    const query5= "DELETE FROM likes WHERE article_id = ?;";
                    const query5_parameters =[currentArticle];
                    global.db.run(query5, query5_parameters, (err) => {
                        if (err)
                        {
                            next(err);
                        }
                        const query6 = "DELETE FROM articles WHERE article_id =?;";
                        const query6_parameters=[currentArticle];
                        global.db.run(query6,query6_parameters, (err) => {
                            if (err)
                            {
                                next(err);
                            }
                            res.redirect(`/users/AuthorHomePage`);
                        });
                    });
                });
            });
        });
    });
    
    



    

});
router.post("/editarticle", (req, res, next) =>{
    const articleID = req.body.article_id2;
    currentArticle = articleID;
    res.redirect(`/users/AuthorEditArticlePage/${currentArticle}`);

});
/**Displays the author Settings page*/
router.get("/AuthorSettingsPage",restrictAccessToAuthors, (req, res, next) => {
    const query = "SELECT * FROM blog WHERE user_id =?;";
    const query_parameters=[currentUserId];
    global.db.all(query,query_parameters, (err, blog) => {
        if (err) 
        {
        next(err); //send the error on to the error handler
        } 
        else 
        {
            res.render("AuthorSettingsPage.ejs", {blog:blog});
        }
    });
});
router.post("/change-blog-tittle", (req, res, next) => {
    currentBlog = req.body.blog_id_title;
    const newBlogTitle =req.body.blog_title;
    const query = "UPDATE blog SET blog_title=? WHERE blog_id=?;";
    const query_parameters = [newBlogTitle, currentBlog];
    global.db.run(query, query_parameters, (err) => {
        if (err)
        {
            next(err);
        }
        else
        {
            res.redirect("/users/AuthorSettingsPage");
        }
    });
});
router.post('/createNewBlog', (req, res, next) => {
    const query ="INSERT INTO blog (blog_title, blog_author, user_id) VALUES(?,?,?);";
    const query_parameters = ['DEFAULT' ,'DEFAULT',currentUserId];
    global.db.run(query, query_parameters, (err) => {
        if (err)
        {
            next(err);
        }
        else
        {
            res.redirect("/users/AuthorSettingsPage");
        }
    });
});

router.post('/select-blog', (req, res, next) => {
    currentBlog =req.body.blog_id1;
    const temp_blog_id = req.body.blog_id;
    const query ="SELECT * FROM blog WHERE blog_id =?;";
    const query_parameters = [temp_blog_id];
    global.db.get(query, query_parameters, (err,blog) => {
        if (err)
        {
            next(err);
        }
        else
        {
            currentBlog = temp_blog_id;
            res.redirect(`/users/AuthorHomePage`);
        }
    });
});
function deleteCommentlikes(temp_blog_id,next){
    
    const query1 = "DELETE FROM Commentlikes WHERE article_id =?;";
    const query1_parameters = [temp_blog_id];
    db.run(query1, query1_parameters, (err) => {
        
        });
        
    
}
function deleteCommentdislikes(temp_blog_id){
    const query1 = "DELETE FROM Commentdislikes WHERE article_id =?;";
    const query1_parameters = [temp_blog_id];
    db.run(query1, query1_parameters, (err) => {

    });
       
}
function deletecomments(temp_blog_id){
    const query3 = "DELETE FROM comments WHERE article_id =?;";
    const query1_parameters = [temp_blog_id];
    db.run(query3,query1_parameters, (err) => {
        
    });
}
function deleteDislikes(temp_blog_id){
    const query1_parameters = [temp_blog_id];
    const query4 = "DELETE FROM Dislikes WHERE article_id = ?;";
    db.run(query4, query1_parameters, (err) => {

    });
            

}
function deletelikes(temp_blog_id){
    const query1_parameters = [temp_blog_id];
    const query5= "DELETE FROM likes WHERE article_id = ?;";
    db.run(query5, query1_parameters, (err) => {

    });
            

}
function deletearticles(temp_blog_id){
    const query1_parameters = [temp_blog_id];
    const query6 ="DELETE FROM articles WHERE article_id =?;";
    db.run(query6, query1_parameters, (err) => {

    });

}
function deleteblog(temp_blog_id){
    const query7_parameters=[temp_blog_id];
    const query6 ="DELETE FROM blog WHERE blog_id =?;";
    db.run(query6, query7_parameters, (err) => {
        
    });

}
router.post('/delete-blog', (req, res, next) => {
    const temp_blog_id = req.body.blog_id1;
    const query ="SELECT article_id FROM articles WHERE blog_id=?;";
    const query_parameters =[temp_blog_id];
    db.all(query, query_parameters, (err,articles) => {
        if(err)
        {
            next(err);
        }
        articles.forEach(function(articles){
            deleteCommentlikes(articles.article_id);
            deleteCommentdislikes(articles.article_id);
            deletecomments(articles.article_id);
            deleteDislikes(articles.article_id);
            deletelikes(articles.article_id);
            deletearticles(articles.article_id);
        });
    });
    deleteblog(temp_blog_id);
    res.redirect("/users/AuthorSettingsPage"); 
});




router.post("/change-blog-author", (req, res, next) => {
    currentBlog = req.body.blog_id_author;
    const newBlogAuthor =req.body.blog_author;
    const query = "UPDATE blog SET blog_author=? WHERE blog_id=?;";
    const query_parameters = [newBlogAuthor, currentBlog];
    global.db.run(query, query_parameters, (err) => {
        if (err)
        {
            next(err);
        }
        else
        {
            res.redirect("/users/AuthorSettingsPage");
        }
    });

});
router.get("/AuthorEditArticlePage/:articleId", (req, res,next) => {
    const query = "SELECT * FROM articles WHERE article_id = ?";
    currentArticle =req.params.articleId;
    global.db.get(query, [currentArticle], (err, article) => {
        if (err) {
            return next(err);
        }
        if (!article) {
            res.status(404).send("Article not found");
        } else {
            res.render("AuthorEditArticlePage.ejs", { article: article });
        }
    });
});
/**Creates a new article and is called from the AuthorHomePage.ejs */
router.post("/createNewArticle", (req, res, next) => {
    //const currentDate = new Date().toLocaleDateString();
    const query ="SELECT user_name FROM users WHERE user_id = ?;";
    const query_parameters = [currentUserId];
    global.db.get(query,query_parameters,(err,username)=>{
        if(err)
        {
            next(err);
        }
        else
        {
            const query3="SELECT * FROM blog WHERE blog_id=?;";
            const query3_parameters=[currentBlog];
            global.db.get(query3,query3_parameters,(err,blog)=>{
                if(err)
                {
                    next(err);
                }
                else if(blog === undefined)
                {
                    res.redirect("/users/AuthorSettingsPage");

                }
                else
                {
                    const query2 = "INSERT INTO articles (article_heading, article_body, article_date_creadted, user_id, article_author, blog_id) VALUES(?, ?, DATETIME(?), ?, ?,?);"
                    const query2_parameters = ["New Draft", "New Draft text", 'now', currentUserId, username.user_name,currentBlog];

                    // Execute the query and send a confirmation message
                    global.db.run(query2, query2_parameters, function (err) {
                        if (err) {
                            next(err); // send the error on to the error handler
                        } else {
                            const newArticleId = this.lastID;
                            currentArticle = newArticleId;
                            res.redirect(`/users/AuthorEditArticlePage/${currentArticle}`); // Redirect to the AuthorEditArticlePage page
                        }
                    });
                }
            });
        }
    });
    
});
/**creates a new article and is called from the AuthorHomePage.ejs*/
router.post("/edit-article", (req, res, next) => {
    const userRequest = req.body.button;
    if(userRequest ==="Save changes to article")
    {
        const query2 = "UPDATE articles SET article_heading=?, article_body =?, article_date_last_edited = DATETIME(?)  WHERE article_id = ?;";
        const query2_parameters = [req.body.article_heading,req.body.article_body,'now',currentArticle]
        // Execute the query and send a confirmation message
        global.db.run(query2, query2_parameters,
            function (err) {
                if (err) {
                    next(err); //send the error on to the error handler
                } else {
                    res.redirect(`/users/AuthorEditArticlePage/${currentArticle}`); // Redirect to the AuthorEditArticlePage page
                }
            }
        );
    }
    else if(userRequest ==="Publish article")
    {
        const query = "UPDATE articles SET article_heading=?, article_body =?, article_date_published =  DATETIME(?) ,article_published=? WHERE article_id = ?;";
        const query_parameters = [req.body.article_heading,req.body.article_body,'now',1,currentArticle]
        // Execute the query and send a confirmation message
        global.db.run(query, query_parameters,
            function (err) {
                if (err) {
                    next(err); //send the error on to the error handler
                } else {
                    res.redirect(`/users/AuthorEditArticlePage/${currentArticle}`); // Redirect to the AuthorEditArticlePage page
                }
            }
        );
    }
    
});






/**Displays the reader home page*/
router.get("/ReaderHomePage", (req, res) => {
    const query = "SELECT * FROM articles WHERE article_published =? AND blog_id =?;";
    const query_parameters = [1,currentBlog];
    global.db.all(query,query_parameters, (err,article) => {
        if (err) 
        {
        next(err); //send the error on to the error handler
        } 
        else 
        {
            const query2 = "SELECT * FROM blog WHERE blog_id =?;";
            global.db.get(query2,[currentBlog], (err,blog) => {
                if (err) 
                {
                next(err); //send the error on to the error handler
                }
                else if(blog === undefined)
                {
                    blog = {blog_title:"No Blog Loaded"};
                    res.render("ReaderHomePage.ejs", {article:article,blog:blog});
                }
                else 
                {
                    res.render("ReaderHomePage.ejs", {article:article,blog:blog});
                }
                
                
            });
           
        }
    });
});
router.post("/loadarticle", (req, res, next) => {
    const articleID = req.body.article_id;
    currentArticle = articleID;
    const query ="UPDATE articles SET article_views=article_views+1 WHERE article_id=?;";
    const query_parameters =[currentArticle];
    global.db.run(query,query_parameters,(err) => {
        if(err)
        {
            next(err);
        }
    });
    res.redirect(`/users/ReaderArticlePage/${currentArticle}`);
});
/**Displays the reader article page*/
router.get("/ReaderArticlePage", (req, res) => {
    res.render("ReaderArticlePage.ejs");
});
router.get("/ReaderArticlePage/:articleId", (req, res, next) => {
    currentArticle =req.params.articleId;
    const query = "SELECT * FROM articles WHERE article_id=?;";

    // Execute the query and send a confirmation message
    global.db.get(query, [currentArticle], (err, article) => {
        if (err) {
            return next(err);
        }
        if (!article) 
        {
            res.status(404).send("Article not found");
        } else 
        {
            const query2="SELECT * FROM comments WHERE article_id=?"
            global.db.all(query2,[currentArticle], (err, comments) => {
                if (err) 
                {
                    return next(err);
                }
                res.render("ReaderArticlePage.ejs", {article:article,comments:comments});
            });

        }
    });
});
router.post("/ReaderArticlePage", (req, res, next) => {
             
            res.redirect(`/users/ReaderArticlePage/${currentArticle}`); // Redirect to the AuthorEditArticlePage page
       
});

router.post("/post-comment", (req, res, next) => {
    const query ="SELECT user_name FROM users WHERE user_id=?;";
    const query_parameters =[currentUserId];
    global.db.get(query,query_parameters,(err, user) => {
        if(err)
        {
            next(err);
        }
        const comment = req.body.comment_body;
        const query2 = "INSERT INTO comments(comment_body, comment_date, comment_name, article_id, user_id)VALUES(?,DATETIME(?),?,?,?);";
        const query2_parameters = [comment,"now",user.user_name,currentArticle,currentUserId];
        global.db.run(query2,query2_parameters,(err) => {
            if(err)
            {
                next(err);
            }
            res.redirect(`/users/ReaderArticlePage/${currentArticle}`);
        });
    });
});
router.post("/delete-comment", (req, res, next) => {
    const comment_id = req.body.comment_id;
    const query = "DELETE FROM Commentlikes WHERE comment_id =?;";
    const query_parameters = [comment_id];
    global.db.run(query, query_parameters, (err) => {
        if (err)
        {
            next(err);
        }
        const query2 = "DELETE FROM Commentdislikes WHERE comment_id =?;";
        global.db.run(query, query_parameters, (err) => {
            if (err)
            {
                next(err);
            }
            const query3 = "DELETE FROM Comments WHERE comment_id =?;";
            global.db.run(query3,query_parameters, (err) => {
                if (err)
                {
                    next(err);
                }
                res.redirect(`/users/ReaderArticlePage/${currentArticle}`);
            });
        });
    });

    
});

router.post("/increaseCommentLikes",(req, res, next) => {
    /**Checks if the current user has already liked the post*/
    const comment_id = req.body.comment_id;
    const query1 = "SELECT * FROM Commentlikes WHERE user_id=? AND article_id = ?;";
    const query1_parameters =[currentUserId,currentArticle];
    global.db.get(query1, query1_parameters, (err,result) => {
        if (err)
            {
                next(err);
            }
        else if (result === undefined)
        {
            /**Updates the like counter for the current article*/
            const query2 = "UPDATE comments SET comment_likes=comment_likes+1 WHERE comment_id=?;";
            global.db.run(query2, [comment_id], (err) => {
                if (err)
                {
                    next(err);
                }
                const query3 = "INSERT INTO Commentlikes (user_id, article_id,comment_id) VALUES(?, ?,?);";
                const query3_parameters = [currentUserId, currentArticle, comment_id];
                global.db.run(query3, query3_parameters, (err) => {
                    if (err)
                    {
                        next(err);
                    }
                });
            });
            /**Adds and links the user to the likes database and removes them 
             * from the dislikes database if they have already disliked the post */
            
        }
        else
        {
            /**Updates the like counter for the current article*/
            const query4 = "UPDATE comments SET comment_likes=comment_likes-1 WHERE comment_id=?;";
            global.db.run(query4, [comment_id], (err) => {
                if (err)
                {
                    next(err);
                }
                const query5 = "DELETE FROM Commentlikes WHERE user_id=? AND comment_id = ?;";
                const query5_parameters = [currentUserId, comment_id];
                global.db.run(query5, query5_parameters, (err) => {
                    if (err)
                    {
                        next(err);
                    }
                });
            });
            /**Adds and links the user to the likes database and removes them 
             * from the dislikes database if they have already disliked the post */
            
        }
    });
    /**Alters the dislikes if the users hase already disliked */
    const query6 = "SELECT * FROM Commentdislikes WHERE user_id=? AND comment_id = ?;";
    const query6_parameters =[currentUserId,comment_id];
    /**checks for existing record */
    global.db.get(query6, query6_parameters, (err,result) => {
        if (err)
        {
            next(err);
        }
        else if (result)
        {

            /**Removes the user from the dislikes database*/
            const query7 = "DELETE FROM Commentdislikes WHERE user_id=? AND comment_id = ?;";
            const query7_parameters =[currentUserId,comment_id];
            global.db.run(query7, query7_parameters, (err) => {
                if (err)
                {
                    next(err);
                }
            });
            /**alters the dislike count */
            const query8 ="UPDATE comments SET comment_dislikes = comment_dislikes-1 WHERE comment_id=?;";
            const query8_parameters =[comment_id];
            global.db.run(query8, query8_parameters, (err) => {
                if (err)
                {
                    next(err);
                }
            });

        }
    });
    
    res.redirect(`/users/ReaderArticlePage/${currentArticle}`); // Redirect to the AuthorEdit
});

router.post("/decreaseCommentLikes",(req, res, next) => {
    /**Checks if the current user has already disliked the post*/
    const commentID = req.body.comment_id;
    
    const query1 = "SELECT * FROM Commentdislikes WHERE user_id=? AND comment_id = ?;";
    const query1_parameters =[currentUserId,commentID];
    global.db.get(query1, query1_parameters, (err,user) => 
    {
        if (err)
        {
            next(err);
        }
        else if (user === undefined)
        {
            /**Updates the like counter for the current article*/
            const query2 = "UPDATE comments SET comment_dislikes=comment_dislikes+1 WHERE comment_id=?;";
            global.db.run(query2, [commentID], (err) => {
                if (err)
                {
                    next(err);
                }
                const query3 = "INSERT INTO Commentdislikes (user_id, comment_id) VALUES(?, ?);";
                const query3_parameters = [currentUserId, commentID];
                global.db.run(query3, query3_parameters, (err) => {
                    if (err)
                    {
                        next(err);
                    }
                    
                });
            });
            /**Adds and links the user to the dislike database and removes them 
             * from the liked database if they have already liked the post */
        }
        else
        {
            /**Updates the like counter for the current article*/
            const query4 = "UPDATE comments SET comment_dislikes=comment_dislikes-1 WHERE comment_id=?;";
            global.db.run(query4, [commentID], (err) => {
                if (err)
                {
                    next(err);
                }
                const query5 = "DELETE FROM Commentdislikes WHERE user_id=? AND comment_id = ?;";
                const query5_parameters = [currentUserId, commentID];
                global.db.run(query5, query5_parameters, (err) => {
                    if (err)
                    {
                        next(err);
                    }
                    
                });
            });
            /**Adds and links the user to the dislike database and removes them 
             * from the liked database if they have already liked the post */
        }
    });
    /**Alters the likes if the users hase already liked */
    const query6 = "SELECT * FROM Commentlikes WHERE user_id=? AND comment_id = ?;";
    const query6_parameters =[currentUserId,commentID];
    global.db.get(query6, query6_parameters, (err,result) => {
        if (err)
        {
            next(err);
        }
        else if (result)
        {
            /**Removes the user from the likes database*/
            const query7 = "DELETE FROM Commentlikes WHERE user_id=? AND comment_id = ?;";
            const query7_parameters =[currentUserId,commentID];
            global.db.run(query7, query7_parameters, (err) => {
                if (err)
                {
                    next(err);
                }
            });
            /**alters the like count */
            const query8="UPDATE comments SET comment_likes=comment_likes-1 WHERE comment_id=?;";
            const query8_parameters =[commentID];
            global.db.run(query8, query8_parameters, (err) => {
                if (err)
                {
                    next(err);
                }
            });

        }
    });
    
    res.redirect(`/users/ReaderArticlePage/${currentArticle}`); // Redirect to the AuthorEdit
});





/**Increases the likes Called in readerArticlePage.ejs */
router.post("/increaseLikes",(req, res, next) => {
    /**Checks if the current user has already liked the post*/
    const query1 = "SELECT * FROM likes WHERE user_id=? AND article_id = ?;";
    const query1_parameters =[currentUserId,currentArticle];
    global.db.get(query1, query1_parameters, (err,result) => {
        if (err)
            {
                next(err);
            }
        else if (result === undefined)
        {
            /**Updates the like counter for the current article*/
            const query2 = "UPDATE articles SET article_likes=article_likes+1 WHERE article_id=?;";
            global.db.run(query2, [currentArticle], (err) => {
                if (err)
                {
                    next(err);
                }
                const query3 = "INSERT INTO likes (user_id, article_id) VALUES(?, ?);";
                const query3_parameters = [currentUserId, currentArticle];
                global.db.run(query3, query3_parameters, (err) => {
                    if (err)
                    {
                        next(err);
                    }
                });
            });
            /**Adds and links the user to the likes database and removes them 
             * from the dislikes database if they have already disliked the post */
            
        }
        else
        {
            /**Updates the like counter for the current article*/
            const query4 = "UPDATE articles SET article_likes=article_likes-1 WHERE article_id=?;";
            global.db.run(query4, [currentArticle], (err) => {
                if (err)
                {
                    next(err);
                }
                const query5 = "DELETE FROM likes WHERE user_id=? AND article_id = ?;";
                const query5_parameters = [currentUserId, currentArticle];
                global.db.run(query5, query5_parameters, (err) => {
                    if (err)
                    {
                        next(err);
                    }
                });
            });
            /**Adds and links the user to the likes database and removes them 
             * from the dislikes database if they have already disliked the post */
            
        }
    });
    /**Alters the dislikes if the users hase already disliked */
    const query6 = "SELECT * FROM Dislikes WHERE user_id=? AND article_id = ?;";
    const query6_parameters =[currentUserId,currentArticle];
    /**checks for existing record */
    global.db.get(query6, query6_parameters, (err,result) => {
        if (err)
        {
            next(err);
        }
        else if (result)
        {

            /**Removes the user from the dislikes database*/
            const query7 = "DELETE FROM Dislikes WHERE user_id=? AND article_id = ?;";
            const query7_parameters =[currentUserId,currentArticle];
            global.db.run(query7, query7_parameters, (err) => {
                if (err)
                {
                    next(err);
                }
            });
            /**alters the dislike count */
            const query8 ="UPDATE articles SET article_dislike = article_dislike-1 WHERE article_id=?;";
            const query8_parameters =[currentArticle];
            global.db.run(query8, query8_parameters, (err) => {
                if (err)
                {
                    next(err);
                }
            });

        }
    });
    
    res.redirect(`/users/ReaderArticlePage/${currentArticle}`); // Redirect to the AuthorEdit
});

/**Decreases the likes Called in readerArticlePage.ejs */
router.post("/decreaseLikes",(req, res, next) => {
    /**Checks if the current user has already disliked the post*/
    
    const query1 = "SELECT * FROM Dislikes WHERE user_id=? AND article_id = ?;";
    const query1_parameters =[currentUserId,currentArticle];
    global.db.get(query1, query1_parameters, (err,user) => 
    {
        if (err)
        {
            next(err);
        }
        else if (user === undefined)
        {
            /**Updates the like counter for the current article*/
            const query2 = "UPDATE articles SET article_dislike=article_dislike+1 WHERE article_id=?;";
            global.db.run(query2, [currentArticle], (err) => {
                if (err)
                {
                    next(err);
                }
                const query3 = "INSERT INTO Dislikes (user_id, article_id) VALUES(?, ?);";
                const query3_parameters = [currentUserId, currentArticle];
                global.db.run(query3, query3_parameters, (err) => {
                    if (err)
                    {
                        next(err);
                    }
                    
                });
            });
            /**Adds and links the user to the dislike database and removes them 
             * from the liked database if they have already liked the post */
        }
        else
        {
            /**Updates the like counter for the current article*/
            const query4 = "UPDATE articles SET article_dislike=article_dislike-1 WHERE article_id=?;";
            global.db.run(query4, [currentArticle], (err) => {
                if (err)
                {
                    next(err);
                }
                const query5 = "DELETE FROM Dislikes WHERE user_id=? AND article_id = ?;";
                const query5_parameters = [currentUserId, currentArticle];
                global.db.run(query5, query5_parameters, (err) => {
                    if (err)
                    {
                        next(err);
                    }
                    
                });
            });
            /**Adds and links the user to the dislike database and removes them 
             * from the liked database if they have already liked the post */
        }
    });
    /**Alters the likes if the users hase already liked */
    const query6 = "SELECT * FROM likes WHERE user_id=? AND article_id = ?;";
    const query6_parameters =[currentUserId,currentArticle];
    global.db.get(query6, query6_parameters, (err,result) => {
        if (err)
        {
            next(err);
        }
        else if (result)
        {
            /**Removes the user from the likes database*/
            const query7 = "DELETE FROM likes WHERE user_id=? AND article_id = ?;";
            const query7_parameters =[currentUserId,currentArticle];
            global.db.run(query7, query7_parameters, (err) => {
                if (err)
                {
                    next(err);
                }
            });
            /**alters the like count */
            const query8="UPDATE articles SET article_likes=article_likes-1 WHERE article_id=?;";
            const query8_parameters =[currentArticle];
            global.db.run(query8, query8_parameters, (err) => {
                if (err)
                {
                    next(err);
                }
            });

        }
    });
    
    res.redirect(`/users/ReaderArticlePage/${currentArticle}`); // Redirect to the AuthorEdit
});


/**
 * @desc Add a new user to the database based on data from the submitted form
 */
router.post("/add-user", (req, res, next) => {
    // Define the query
    if(req.body.user_name=="")
    {
        res.render("add-user.ejs", {error: "Please enter a username"});
    }
    else
    {
        query = "INSERT INTO users (user_name,user_is_author) VALUES( ?,? );"
        query_parameters = [req.body.user_name,req.body.user_is_author == 1?1:0]
        
        // Execute the query and send a confirmation message
        global.db.run(query, query_parameters,
            function (err) {
                if (err) {
                    next(err); //send the error on to the error handler
                } else {
                    res.send(`New data inserted @ id ${this.lastID}! Please remeber your user ID`);
                    currentUserId = this.lastID;
                    next();
                }
            }
        );
        if(req.body.user_is_author ==1)
        {
            query2="INSERT INTO blog (blog_title,blog_author,user_id) VALUES( ?,?,? );";
            query2_parameters =['DEFAULT',req.body.user_name,currentUserId];
            global.db.run(query2, query2_parameters,
                function (err) {
                    if (err) {
                        next(err); //send the error on to the error handler
                    } else {
                        currentBlog = this.lastID;
                        next();
                    }
                }
            );
        }
        

    }
});

// Export the router object so index.js can access it
module.exports = router;
