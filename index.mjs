import express from 'express';
import mysql from 'mysql2/promise';

const app = express();

app.set('view engine', 'ejs');
app.use(express.static('public'));

//for Express to get values using POST method
app.use(express.urlencoded({extended:true}));

//setting up database connection pool
const pool = mysql.createPool({
    host: "l6slz5o3eduzatkw.cbetxkdyhwsb.us-east-1.rds.amazonaws.com",
    user: "gssqs8dukmiv9z1b",
    password: "ls31v0rctb7qsheu",
    database: "f86z33msqsuec99p",
    connectionLimit: 10,
    waitForConnections: true
});

//routes
app.get('/', (req, res) => {
   res.render('index')
});

//display form for input Author information
app.get("/author/new", (req, res) => {
   res.render("newAuthor");
});


//add author/new author section
app.post("/author/new", async function(req, res){
  let fName = req.body.fName;
  let lName = req.body.lName;
  let birthDate = req.body.birthDate;
  let deathDate = req.body.deathDate;
  let sex = req.body.sex;
  let profession = req.body.profession;
  let country = req.body.country;
  let portrait = req.body.portrait;
  let biography = req.body.biography;
  
  if (!req.body.sex){
    return res.render("newAuthor", {message: "Please select a gender."});
  }

  if (!req.body.fName && !req.body.lName) {
    return res.render("newAuthor", {message: "Please enter author name."});
  }
  //the above could be done as const{all the params listed above separated by commas} = req.body; (theoretically, will just leave it for now)

  let sql = `INSERT INTO q_authors
             (firstName, lastName, dob, dod, sex, profession, country, portrait, biography)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;
  let params = [fName, lName, birthDate, deathDate, sex, profession, country, portrait, biography];
  const [rows] = await pool.query(sql, params);
  res.render("newAuthor", 
             {"message": "Author added!"});
});

app.get("/authors", async function(req, res){
 let sql = `SELECT *
            FROM q_authors
            ORDER BY lastName`;
 const [rows] = await pool.query(sql);
 res.render("authorList", {"authors":rows});
});


//edit author section
app.get("/author/edit", async function(req, res){


 let authorId = req.query.authorId;


 let sql = `SELECT *, 
        DATE_FORMAT(dob, '%Y-%m-%d') dobISO, DATE_FORMAT(dod, '%Y-%m-%d') dodISO
        FROM q_authors
        WHERE authorId =  ?`;
 const [rows] = await pool.query(sql, [authorId]);
 res.render("editAuthor", {"authorInfo":rows});
});

app.post("/author/edit", async function(req, res){
  let sql = `UPDATE q_authors
            SET firstName = ?,
                lastName = ?,
                dob = ?,
                dod = ?,
                sex = ?,
                country = ?,
                profession = ?,
                portrait = ?,
                biography = ?

            WHERE authorId =  ?`;


  let params = [req.body.fName,  
              req.body.lName, req.body.dob, req.body.dod, 
              req.body.sex, req.body.country, req.body.profession, req.body.portrait, req.body.biography, req.body.authorId];         
  const [rows] = await pool.query(sql,params);
  res.redirect("/authors");
});


//delete author section
app.get("/author/delete", async function(req, res){


 let authorId = req.query.authorId;


 let sql = `DELETE 
        FROM q_authors
        WHERE authorId =  ?`;
 const [rows] = await pool.query(sql, [authorId]);
 res.redirect("/authors");
});



//QUOTES PORTION OF ASSIGNMENT

//display form for input quotes information
app.get("/quotes/new", (req, res) => {
   res.render("newQuote");
});


//add quotes/new quotes section
app.post("/quotes/new", async function(req, res){
  let quote = req.body.quote;
  let category = req.body.category;
  let likes = req.body.likes;
  
  let sql = `INSERT INTO q_quotes
             (quote, category, likes)
              VALUES (?, ?, ?)`;
  let params = [quote, category, likes];
  const [rows] = await pool.query(sql, params);
  res.render("newQuote", 
             {"message": "Quote added!"});
});

app.get("/quotes", async function(req, res){
//  let sql = `SELECT *
//             FROM q_quotes
//             ORDER BY quoteId`;
   let sql = `SELECT
                q.quoteId, q.authorId, q.quote, q.category, q.likes, a.firstName, a.lastName
                FROM q_quotes q
                LEFT JOIN q_authors a
                ON q.authorId = a.authorId
                ORDER BY q.quoteId`;

 const [rows] = await pool.query(sql);
 res.render("quoteList", {"quotes":rows});
});


//edit quotes section
app.get("/quotes/edit", async function(req, res){


 let quoteId = req.query.quoteId;


 let sql = `SELECT
                q.quoteId, q.authorId, q.quote, q.category, q.likes, a.firstName, a.lastName
                FROM q_quotes q
                LEFT JOIN q_authors a
                ON q.authorId = a.authorId
                WHERE q.quoteId = ?`;
 const [rows] = await pool.query(sql, [quoteId]);
 res.render("editQuotes", {"quotesInfo":rows});
});

app.post("/quotes/edit", async function(req, res){
  let sql = `UPDATE q_quotes
            SET quote = ?,
                category = ?,
                likes = ?

            WHERE quoteId =  ?`;


  let params = [req.body.quote,  
              req.body.category, req.body.likes, req.body.quoteId];         
  const [rows] = await pool.query(sql,params);
  res.redirect("/quotes");
});


//delete quotes section
app.get("/quotes/delete", async function(req, res){


 let quoteId = req.query.quoteId;


 let sql = `DELETE 
        FROM q_quotes
        WHERE quoteId =  ?`;
 const [rows] = await pool.query(sql, [quoteId]);
 res.redirect("/quotes");
});





app.get("/dbTest", async(req, res) => {
   try {
        const [rows] = await pool.query("SELECT CURDATE()");
        res.send(rows);
    } catch (err) {
        console.error("Database error:", err);
        res.status(500).send("Database error");
    }
});//dbTest

app.listen(3000, ()=>{
    console.log("Express server running")
})

 