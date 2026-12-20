const readCatalog = require("../utils/readCatalog");

readCatalog(process.argv[2])
    .then(movies => console.log("Validated " + movies.length + " unique movie IDs."))
    .catch(error => {
        console.error(error.message);
        process.exitCode = 1;
    });
