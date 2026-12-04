// a = correct answer, w = wrong answers (any number from 2 to 4), why = shown after answering
const QUIZ_QUESTIONS = [
    { q: "Who began the ministry in 1986 through missionary work in Pasil, Cebu City?", a: "Reverend Peter Ng", w: ["Pastor Joel M. Tatoy", "Pastor Renen Candia", "Pastor Melendez"], why: "Reverend Peter Ng, a Singaporean missionary, started the work in 1986." },
    { q: "In what year was Saved by Grace Church's ministry started?", a: "1986", w: ["1979", "2001", "2003"], why: "The ministry began in 1986, which is why the church now has over 40 years of history." },
    { q: "Which Bible passage is the church's foundation?", a: "Ephesians 2:8–9", w: ["John 3:16", "Romans 8:28", "Psalm 23:1"], why: "The church name reflects salvation by grace through faith, declared in Ephesians 2:8–9." },
    { q: "What is the church motto?", a: "Where People are Saved, Live and Grow by God's Grace", w: ["Where Everyone is Welcome, Loved and Served", "Saved to Serve, Called to Love", "Growing Together in Faith and Fellowship"], why: "The motto has three parts: Saved, Live, and Grow by God's grace." },
    { q: "What does ISM, the school founded by Rev. Peter Ng, stand for?", a: "International School of Missions", w: ["Institute of Sacred Ministries", "International Society of Missionaries", "Independent School of Ministry"], why: "ISM trained students in God's Word and prepared them for Christian service and soul-winning." },
    { q: "Where did the early believers of Jesus Saves Mission gather?", a: "Ahok Building, Suba, Cebu City", w: ["Faith In God Christian Learning Center", "A school hall in Carbon", "The Mandaue City Police Office"], why: "They met at the Ahok Building on M. de la Concepcion Street, Suba, Cebu City." },
    { q: "Which pastors led Jesus Saves Mission in its early days?", a: "Pastors Melendez and Othello Caturan", w: ["Pastors Renen Candia and Joel Tatoy", "Pastors Peter Ng and Melendez", "Pastors Caturan and Candia"], why: "The growing ministry gathered under Pastors Melendez and Othello Caturan." },
    { q: "Which family was among the pioneering families of the church?", a: "Zaragoza", w: ["Digamos", "Nuena", "Gesim"], why: "The pioneering families included the Zaragoza, Tatoy, Cabaral, and Amodia families." },
    { q: "In what year did the church become independent?", a: "2001", w: ["1986", "2003", "2004"], why: "In April 2001, the church became independent." },
    { q: "Who led the church when it became independent in April 2001?", a: "Pastor Renen Candia", w: ["Pastor Joel M. Tatoy", "Rev. Peter Ng", "Pastor Othello Caturan"], why: "Independence came under the leadership of Pastor Renen Candia." },
    { q: "In what year was Pastor Joel M. Tatoy ordained?", a: "2004", w: ["2001", "2002", "2003"], why: "Leadership was entrusted to him in 2002, and he was officially ordained in 2004." },
    { q: "What name did the church officially adopt in 2003?", a: "Saved By Grace Fundamental Bible Church", w: ["Jesus Saves Mission", "Grace Community Church", "Pasil Gospel Fellowship"], why: "It was later shortened to Saved By Grace Church." },
    { q: "Which fellowship is the church affiliated with?", a: "Fellowship of the Great Commission Fundamental Bible Churches Inc.", w: ["Philippine Council of Evangelical Churches", "Baptist Convention of the Philippines", "Christian Missionary Alliance"], why: "The church shares this fellowship's commitment to biblical faith, evangelism, and discipleship." },
    { q: "Which of these is NOT one of the Five E's?", a: "Eternal", w: ["Evangelism", "Edification", "Equipping"], why: "The Five E's are Evangelism, Establishment, Edification, Equipping, and Expansion." },
    { q: "In the Five E's, what does Evangelism mean?", a: "People are saved", w: ["Believers are grounded", "Believers are strengthened", "The Gospel reaches more people"], why: "Evangelism is the first E: people are saved." },
    { q: "In the Five E's, what does Equipping mean?", a: "Believers are prepared to serve", w: ["People are saved", "Believers are grounded", "The Gospel reaches more people"], why: "Equipping prepares believers for Christian service." },
    { q: "In the Five E's, which one means 'The Gospel reaches more people'?", a: "Expansion", w: ["Establishment", "Edification", "Evangelism"], why: "Expansion is the fifth E." },
    { q: "Which is NOT one of the three expressions of the church motto?", a: "Serve by God's Grace", w: ["Saved by God's Grace", "Live by God's Grace", "Grow by God's Grace"], why: "The three expressions are Saved, Live, and Grow by God's Grace." },
    { q: "Which verses support 'Grow by God's Grace'?", a: "2 Peter 3:18 and Acts 20:32", w: ["Ephesians 2:8–9", "Titus 2:11–12", "Matthew 28:19–20"], why: "Growth comes through God's Word, discipleship, fellowship, and Christian service." },
    { q: "What two ordinances did the Lord Jesus Christ institute for the local church?", a: "Water Baptism and the Lord's Supper", w: ["Baptism and Confirmation", "Communion and Confession", "Foot Washing and Baptism"], why: "These two ordinances are in the church's Statement of Faith." },
    { q: "According to the Statement of Faith, how many books are in the Holy Bible?", a: "66", w: ["39", "27", "73"], why: "The 66 books of the Old and New Testaments are the verbally inspired and preserved Word of God." },
    { q: "Who are the three Persons of the Godhead?", a: "God the Father, God the Son, and God the Holy Ghost", w: ["Father, Mary, and Holy Spirit", "Creator, Savior, and Angel", "Father, Son, and the Church"], why: "The three are one in essence and equal in divine nature." },
    { q: "According to the Statement of Faith, who is our only Mediator and High Priest?", a: "Jesus Christ", w: ["The pastor", "The church board", "The apostles"], why: "This is the priesthood of believers: every believer has direct access to God through Christ." },
    { q: "By what is salvation received, according to the church's faith?", a: "By grace through faith, not by works", w: ["By good works", "By religious ceremonies", "By human merit"], why: "Salvation is God's gift, not earned." },
    { q: "The believer is sealed by the Holy Spirit until when?", a: "The day of redemption", w: ["The next revival", "Baptism day", "The end of the year"], why: "This is the doctrine of the eternal security of the believer." },
    { q: "On what day and time is the midweek Prayer & Bible Study?", a: "Wednesdays at 7:00 PM", w: ["Tuesdays at 7:00 PM", "Thursdays at 7:30 PM", "Fridays at 6:00 PM"], why: "It includes intercessory prayer, devotional sharing, and Bible study." },
    { q: "When does the Youth Fellowship meet?", a: "Every first Sunday at 2:00 PM", w: ["Every Saturday at 4:00 PM", "Every last Sunday at 9:00 AM", "Every Friday at 7:00 PM"], why: "The youth gather monthly on the first Sunday." },
    { q: "When is the church's annual Sportsfest held?", a: "Every 1st of May", w: ["Every 1st of January", "Every Christmas Eve", "Every Easter Sunday"], why: "It promotes unity, teamwork, and fellowship." },
    { q: "What is the theme of the Annual Thanksgiving Conference 2027?", a: "Unshaken: Standing Firm in an Unstable World", w: ["Rooted in Grace", "Walking by Faith", "Called to Serve"], why: "The conference verse is 1 Corinthians 15:58." },
    { q: "Which verse accompanies the 2027 Thanksgiving Conference theme?", a: "1 Corinthians 15:58", w: ["Philippians 4:13", "Isaiah 40:31", "Joshua 1:9"], why: "It begins 'Therefore, my beloved brethren, be ye stedfast, unmoveable...'" },
    { q: "On which street is the church located?", a: "L. Abellar Street, Pasil, Cebu City", w: ["Colon Street, Cebu City", "Osmeña Boulevard, Cebu City", "M. C. Briones Street, Mandaue City"], why: "It is near the Suba Barangay Hall." },
    { q: "Whose hall does the church use for worship services today?", a: "Faith In God Christian Learning Center", w: ["Suba Barangay Hall", "Ahok Building", "A public school gymnasium"], why: "The church continues its ministry in that hall on L. Abellar Street." },
    { q: "What is Pastor Joel M. Tatoy's role at the church?", a: "Senior Lead Pastor", w: ["Missionary-founder", "Youth Pastor", "Church Treasurer"], why: "He has led the congregation since 2002." },
    { q: "Which Latin phrase appears in the footer beside the church name?", a: "Soli Deo Gloria", w: ["Sola Scriptura", "Ad Majorem Dei Gloriam", "Pax Vobiscum"], why: "It means 'Glory to God alone.'" },
    { q: "Which passage is the Great Commission?", a: "Matthew 28:19–20", w: ["Genesis 1:1", "Psalm 119:105", "Romans 12:2"], why: "Believers are to preach the Gospel, make disciples, baptize, and teach." },
    { q: "Where did the ministry first reach out to underserved communities?", a: "Pasil, Cebu City", w: ["Lapu-Lapu City", "Talisay City", "Danao City"], why: "The 1986 outreach began among underserved communities in Pasil." },
    { q: "When is the tentative date for our thanksgiving anniversary in 2027?", a: "18th of April", w: ["4th of April", "25th of April", "11th of April"], why: "April 18, 2027 is the Tentative Date for our anniversary." },
    {
        q: "What does SGC stand for?",
        a: "Saved By Grace Church",
        w: ["Servants of God's Children", "Sharing God's Compassion", "Saved God's Congregation"],
        why: "SGC is the abbreviation for Saved By Grace Church."
    },
    {
        q: "What is the ultimate purpose of serving in a ministry team?",
        a: "To build a stronger church for God's glory",
        w: ["To become popular in the church", "To receive personal recognition", "To gain leadership positions"],
        why: "The poster emphasizes building a stronger church for God's glory."
    },
    {
        q: "Which ministry helps believers grow in their faith?",
        a: "Discipleship Ministry",
        w: ["Prayer & Care Ministry", "Evangelism Ministry", "Visitation Ministry"],
        why: "The Discipleship Ministry helps believers grow in their faith."
    },
    {
        q: "What is the primary focus of the Discipleship Ministry?",
        a: "Helping believers become mature disciples of Christ",
        w: ["Organizing church celebrations", "Providing financial assistance", "Managing church facilities"],
        why: "It helps believers grow in faith and become mature disciples of Christ."
    },
    {
        q: "What does the Discipleship Ministry encourage believers to become established in?",
        a: "God's Word",
        w: ["Church traditions", "Personal opinions", "Worldly knowledge"],
        why: "The ministry helps believers become established in God's Word."
    },
    {
        q: "What is the slogan of the Discipleship Ministry?",
        a: "GROW in Christ.",
        w: ["PRAY and CARE for one another.", "REACH the lost.", "LOVE in Action."],
        why: "The Discipleship Ministry uses the slogan 'GROW in Christ.'"
    },
    {
        q: "Which ministry focuses on spiritual growth and maturity?",
        a: "Discipleship Ministry",
        w: ["Worship Ministry", "Labor of Love Ministry", "Evangelism Ministry"],
        why: "The Discipleship Ministry focuses on helping believers mature in Christ."
    },
    {
        q: "Which ministry leads the church in prayer?",
        a: "Prayer & Care Ministry",
        w: ["Visitation Ministry", "Worship Ministry", "Evangelism Ministry"],
        why: "The Prayer & Care Ministry leads the church in prayer."
    },
    {
        q: "What does the Prayer & Care Ministry provide to the church family?",
        a: "Encouragement, support, and follow-up",
        w: ["Entertainment, games, and competitions", "Transportation, food, and equipment", "Training, employment, and scholarships"],
        why: "It cares for the needs of the church family through encouragement, support, and follow-up."
    },
    {
        q: "What is the main responsibility of the Prayer & Care Ministry?",
        a: "Caring for the needs of the church family",
        w: ["Managing church finances", "Organizing musical performances", "Conducting community surveys"],
        why: "The ministry provides prayer and care for the needs of the church family."
    },
    {
        q: "What is the slogan of the Prayer & Care Ministry?",
        a: "PRAY and CARE for one another.",
        w: ["GROW in Christ.", "WORSHIP God together.", "REACH the lost."],
        why: "The Prayer & Care Ministry promotes praying and caring for one another."
    },
    {
        q: "Which ministry emphasizes prayer, encouragement, and follow-up?",
        a: "Prayer & Care Ministry",
        w: ["Discipleship Ministry", "Evangelism Ministry", "Worship Ministry"],
        why: "These are among the responsibilities of the Prayer & Care Ministry."
    },
    {
        q: "Which ministry shares the good news of salvation?",
        a: "Evangelism Ministry",
        w: ["Worship Ministry", "Visitation Ministry", "Discipleship Ministry"],
        why: "The Evangelism Ministry shares the good news of salvation."
    },
    {
        q: "What is the primary mission of the Evangelism Ministry?",
        a: "Reaching the lost and inviting people to know and follow Jesus Christ",
        w: ["Teaching musical instruments", "Organizing church decorations", "Providing technical support"],
        why: "The Evangelism Ministry reaches out to the lost and invites people to follow Jesus Christ."
    },
    {
        q: "What is the slogan of the Evangelism Ministry?",
        a: "REACH the lost.",
        w: ["GROW in Christ.", "GO, ENCOURAGE, and CONNECT.", "LOVE in Action."],
        why: "The Evangelism Ministry uses the slogan 'REACH the lost.'"
    },
    {
        q: "What message does the Evangelism Ministry share?",
        a: "The good news of salvation",
        w: ["Church announcements", "Musical arrangements", "Community schedules"],
        why: "Sharing the good news of salvation is its primary responsibility."
    },
    {
        q: "Which ministry builds stronger relationships through visiting members and guests?",
        a: "Visitation Ministry",
        w: ["Discipleship Ministry", "Evangelism Ministry", "Worship Ministry"],
        why: "The Visitation Ministry builds relationships through personal visits."
    },
    {
        q: "Who are the people specifically mentioned as recipients of visitation?",
        a: "Members, guests, the sick, and families in need",
        w: ["Only church leaders", "Only new church members", "Only ministry volunteers"],
        why: "The poster identifies members, guests, the sick, and families in need."
    },
    {
        q: "What does the Visitation Ministry provide during visits?",
        a: "Prayer, encouragement, and Christian love",
        w: ["Financial reports and documents", "Musical instruments and equipment", "Food sales and entertainment"],
        why: "The ministry provides prayer, encouragement, and Christian love."
    },
    {
        q: "What is the slogan of the Visitation Ministry?",
        a: "GO, ENCOURAGE, and CONNECT.",
        w: ["PRAY and CARE for one another.", "REACH the lost.", "WORSHIP God together."],
        why: "The Visitation Ministry promotes going, encouraging, and connecting with others."
    },
    {
        q: "Which ministry leads the church in meaningful worship?",
        a: "Worship Ministry",
        w: ["Labor of Love Ministry", "Prayer & Care Ministry", "Visitation Ministry"],
        why: "The Worship Ministry leads the church in meaningful worship."
    },
    {
        q: "What does the Worship Ministry use to lead meaningful worship?",
        a: "Songs, music, and media",
        w: ["Books, food, and decorations", "Prayer requests and visits", "Games, sports, and activities"],
        why: "The Worship Ministry uses songs, music, and media to honor God."
    },
    {
        q: "What is the purpose of the Worship Ministry's songs, music, and media?",
        a: "To honor God and help the congregation focus on Him",
        w: ["To entertain only the ministry members", "To promote individual performers", "To organize church fundraising"],
        why: "Its activities help honor God and direct the congregation's focus toward Him."
    },
    {
        q: "What is the slogan of the Worship Ministry?",
        a: "WORSHIP God together.",
        w: ["GROW in Christ.", "REACH the lost.", "LOVE in Action."],
        why: "The Worship Ministry uses the slogan 'WORSHIP God together.'"
    },
    {
        q: "Which ministry shows Christ's love through practical acts of service?",
        a: "Labor of Love Ministry",
        w: ["Discipleship Ministry", "Worship Ministry", "Evangelism Ministry"],
        why: "The Labor of Love Ministry demonstrates Christ's love through practical service."
    },
    {
        q: "Whose needs does the Labor of Love Ministry serve?",
        a: "The church family and community",
        w: ["Only the ministry leaders", "Only church visitors", "Only the worship team"],
        why: "It serves the needs of both the church family and the community."
    },
    {
        q: "What is the slogan of the Labor of Love Ministry?",
        a: "LOVE in Action. SERVE with Compassion.",
        w: ["GROW in Christ.", "GO, ENCOURAGE, and CONNECT.", "PRAY and CARE for one another."],
        why: "The Labor of Love Ministry promotes love in action and compassionate service."
    },
    {
        q: "What values does the Labor of Love Ministry demonstrate?",
        a: "Compassion and service",
        w: ["Competition and recognition", "Popularity and leadership", "Entertainment and performance"],
        why: "The ministry demonstrates Christ's love through compassion and service."
    },
    {
        q: "Which ministry should you join if you want to help believers grow spiritually?",
        a: "Discipleship Ministry",
        w: ["Worship Ministry", "Visitation Ministry", "Labor of Love Ministry"],
        why: "The Discipleship Ministry focuses on spiritual growth and maturity."
    },
    {
        q: "Which ministry should you join if you want to pray for and encourage church members?",
        a: "Prayer & Care Ministry",
        w: ["Evangelism Ministry", "Worship Ministry", "Discipleship Ministry"],
        why: "The Prayer & Care Ministry provides prayer, encouragement, support, and follow-up."
    },
    {
        q: "Which ministry should you join if you want to share the Gospel with others?",
        a: "Evangelism Ministry",
        w: ["Visitation Ministry", "Worship Ministry", "Labor of Love Ministry"],
        why: "The Evangelism Ministry shares the good news of salvation."
    },
    {
        q: "Which ministry should you join if you want to visit sick members and families in need?",
        a: "Visitation Ministry",
        w: ["Discipleship Ministry", "Worship Ministry", "Evangelism Ministry"],
        why: "The Visitation Ministry visits the sick and families in need."
    },
    {
        q: "Which ministry should you join if you want to serve through songs, music, and media?",
        a: "Worship Ministry",
        w: ["Prayer & Care Ministry", "Labor of Love Ministry", "Visitation Ministry"],
        why: "The Worship Ministry serves through songs, music, and media."
    },
    {
        q: "Which ministry should you join if you want to demonstrate Christ's love through practical service?",
        a: "Labor of Love Ministry",
        w: ["Discipleship Ministry", "Evangelism Ministry", "Worship Ministry"],
        why: "The Labor of Love Ministry serves the church family and community through compassion."
    },








];