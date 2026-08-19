/* =========================================================
   AI CODING MENTOR
   Frontend Rule-Based Code Analyzer
   ========================================================= */


/* ================= ELEMENTS ================= */

const codeEditor = document.getElementById("code");
const language = document.getElementById("language");

const analyzeBtn = document.getElementById("analyzeBtn");
const buttonText = document.getElementById("buttonText");

const loading = document.getElementById("loading");

const errorsBox = document.getElementById("errors");
const explanationBox = document.getElementById("explanation");
const fixBox = document.getElementById("fix");
const conceptBox = document.getElementById("concept");

const errorCount = document.getElementById("errorCount");
const warningCount = document.getElementById("warningCount");
const successCount = document.getElementById("successCount");

const fileName = document.getElementById("fileName");
const lineInfo = document.getElementById("lineInfo");

const exampleBtn = document.getElementById("exampleBtn");
const clearBtn = document.getElementById("clearBtn");


/* ================= EXAMPLES ================= */

const examples = {

    C: `#include <stdio.h>

int main()
{
    int a, b, sum;

    printf("Enter two numbers: ");
    scanf(" %d", &a, );

    sum = a + b

    printf("The sum is: %d", sum);

    return 0;
}`,

    "C++": `#include <iostream>
using namespace std;

int main()
{
    int a, b;

    cout << "Enter two numbers: ";
    cin >> a >> b

    int sum = a + b;

    cout << "Sum = " << sum << endl;

    return 0;
}`,

    Java: `public class Main {

    public static void main(String[] args) {

        int a = 10;
        int b = 20;

        int sum = a + b

        System.out.println("Sum = " + sum);
    }
}`,

    JavaScript: `function calculate() {

    let a = 10;
    let b = 20;

    let sum = a + b

    console.log("Sum:", sum);
}`,

    Python: `def calculate():

    a = 10
    b = 20

    sum = a + b

    print("Sum:", sum)

calculate()`
};


/* ================= FILE NAME ================= */

language.addEventListener("change", () => {

    const names = {
        C: "main.c",
        "C++": "main.cpp",
        Java: "Main.java",
        JavaScript: "script.js",
        Python: "main.py"
    };

    fileName.textContent = names[language.value];

    updateLineCount();

    loadPlaceholder();
});


function loadPlaceholder() {

    const lang = language.value;

    if (lang === "C") {
        codeEditor.placeholder =
`#include <stdio.h>

int main()
{
    printf("Hello World");
    return 0;
}`;
    }

    else if (lang === "C++") {
        codeEditor.placeholder =
`#include <iostream>

int main()
{
    std::cout << "Hello World";
    return 0;
}`;
    }

    else if (lang === "Java") {
        codeEditor.placeholder =
`public class Main
{
    public static void main(String[] args)
    {
        System.out.println("Hello World");
    }
}`;
    }

    else if (lang === "JavaScript") {
        codeEditor.placeholder =
`function hello() {
    console.log("Hello World");
}

hello();`;
    }

    else if (lang === "Python") {
        codeEditor.placeholder =
`def hello():
    print("Hello World")

hello()`;
    }
}


/* ================= LINE COUNT ================= */

function updateLineCount() {

    const lines = codeEditor.value.split("\n").length;

    lineInfo.textContent = `Lines: ${lines}`;
}

codeEditor.addEventListener("input", updateLineCount);


/* =========================================================
   MAIN ANALYZER
   ========================================================= */

analyzeBtn.addEventListener("click", analyzeCode);


function analyzeCode() {

    const code = codeEditor.value.trim();
    const lang = language.value;

    if (!code) {

        showEmptyMessage();

        return;
    }

    loading.style.display = "flex";

    analyzeBtn.disabled = true;
    buttonText.textContent = "Analyzing...";

    /*
       Small delay makes the analyzer feel like an AI tool.
    */

    setTimeout(() => {

        let result;

        switch (lang) {

            case "C":
                result = analyzeC(code);
                break;

            case "C++":
                result = analyzeCpp(code);
                break;

            case "Java":
                result = analyzeJava(code);
                break;

            case "JavaScript":
                result = analyzeJavaScript(code);
                break;

            case "Python":
                result = analyzePython(code);
                break;

            default:
                result = {
                    errors: [],
                    warnings: [],
                    checks: 0
                };
        }

        displayResults(result, lang, code);

        loading.style.display = "none";

        analyzeBtn.disabled = false;
        buttonText.textContent = "Analyze Code";

    }, 700);
}


/* =========================================================
   COMMON FUNCTIONS
   ========================================================= */


/*
   Remove strings and comments temporarily.

   This prevents the analyzer from thinking that a character
   inside a string is real code.
*/

function cleanCodeLine(line) {

    return line
        .replace(/\/\/.*$/g, "")
        .replace(/\/\*.*?\*\//g, "")
        .replace(/"(?:\\.|[^"\\])*"/g, '""')
        .replace(/'(?:\\.|[^'\\])*'/g, "''");
}


/*
   Check matching brackets.
*/

function checkBrackets(code) {

    const errors = [];

    const stack = [];

    const pairs = {
        "(": ")",
        "{": "}",
        "[": "]"
    };

    const opening = ["(", "{", "["];

    const closing = [")", "}", "]"];

    let line = 1;

    for (let i = 0; i < code.length; i++) {

        if (code[i] === "\n") {
            line++;
        }

        const char = code[i];

        if (opening.includes(char)) {

            stack.push({
                char: char,
                line: line
            });

        }

        else if (closing.includes(char)) {

            if (stack.length === 0) {

                errors.push({
                    line,
                    message: `Unexpected '${char}'. There is no matching opening bracket.`,
                    fix: `Check whether '${char}' should be present or add the correct opening bracket.`
                });

            }

            else {

                const last = stack.pop();

                if (pairs[last.char] !== char) {

                    errors.push({
                        line,
                        message: `Bracket '${char}' does not match '${last.char}'.`,
                        fix: `Make sure the opening and closing brackets match.`
                    });

                }

            }
        }
    }


    while (stack.length > 0) {

        const item = stack.pop();

        errors.push({
            line: item.line,
            message: `Opening '${item.char}' does not have a matching closing bracket.`,
            fix: `Add the required closing '${pairs[item.char]}'.`
        });
    }

    return errors;
}


/*
   Detect missing semicolon.

   Mainly intended for C/C++/Java/JavaScript.
*/

function checkSemicolons(code, lang) {

    const errors = [];

    if (lang === "Python") {
        return errors;
    }

    const lines = code.split("\n");

    lines.forEach((originalLine, index) => {

        const lineNumber = index + 1;

        let line = cleanCodeLine(originalLine).trim();

        if (!line) return;

        if (line.startsWith("#")) return;

        if (line.endsWith("{")) return;

        if (line.endsWith("}")) return;

        if (line === "else") return;

        if (line.startsWith("else ")) return;

        if (line.startsWith("if ") && line.endsWith(")")) return;

        if (line.startsWith("while ") && line.endsWith(")")) return;

        if (line.startsWith("for ") && line.endsWith(")")) return;

        if (line.startsWith("switch ") && line.endsWith(")")) return;

        if (line.startsWith("class ")) return;

        if (line.startsWith("public class ")) return;

        if (line.startsWith("function ")) return;

        if (line.endsWith(":")) return;


        /*
           C/C++/Java
        */

        const statementKeywords = [
            "return ",
            "break",
            "continue",
            "printf",
            "scanf",
            "cout",
            "cin",
            "System.out",
            "int ",
            "float ",
            "double ",
            "char ",
            "long ",
            "short ",
            "boolean ",
            "String ",
            "let ",
            "const ",
            "var ",
            "console.",
            "sum ",
            "a ",
            "b "
        ];


        const looksLikeStatement =
            statementKeywords.some(keyword =>
                line.startsWith(keyword)
            ) ||
            line.includes(" = ") ||
            line.includes("++") ||
            line.includes("--");


        if (
            looksLikeStatement &&
            !line.endsWith(";") &&
            !line.endsWith(",") &&
            !line.endsWith("(")
        ) {

            errors.push({

                line: lineNumber,

                message: "Possible missing semicolon ';'.",

                fix: `Add ';' at the end of the statement:\n${originalLine.trim()};`

            });
        }

    });

    return errors;
}


/* =========================================================
   C ANALYZER
   ========================================================= */

function analyzeC(code) {

    const errors = [];
    const warnings = [];

    const lines = code.split("\n");


    /* Brackets */

    errors.push(...checkBrackets(code));


    /* Semicolons */

    errors.push(...checkSemicolons(code, "C"));


    /* scanf checks */

    lines.forEach((lineText, index) => {

        const line = lineText.trim();

        if (!line) return;


        if (line.includes("scanf")) {

            /*
               Detect comma immediately before closing parenthesis.

               scanf("%d", &a, );
            */

            if (/scanf\s*\([^;]*,\s*\)/.test(line)) {

                errors.push({

                    line: index + 1,

                    message: "Extra comma detected inside scanf().",

                    fix: "Remove the extra comma. Example: scanf(\"%d\", &a);"

                });
            }


            /*
               Detect scanf variable without &.

               scanf("%d", a);
            */

            if (
                /scanf\s*\([^)]*"%[diufc]"[^)]*,\s*[a-zA-Z_][a-zA-Z0-9_]*/.test(line) &&
                !/scanf\s*\([^)]*"\s*%[diufc]\s*"[^)]*&/.test(line)
            ) {

                warnings.push({

                    line: index + 1,

                    message: "Check scanf variable. In C, scanf usually needs '&' before a normal variable.",

                    fix: "Example: scanf(\"%d\", &a);"

                });
            }

        }


        /*
           Detect printf without semicolon.
        */

        if (
            line.includes("printf(") &&
            !line.endsWith(";")
        ) {

            errors.push({

                line: index + 1,

                message: "printf() statement appears to be missing ';'.",

                fix: "Add ';' after printf()."

            });
        }


        /*
           Detect main function.
        */

        if (
            line.includes("int main") &&
            !line.includes("(")
        ) {

            errors.push({

                line: index + 1,

                message: "Invalid main function declaration.",

                fix: "Use: int main()"

            });
        }

    });


    /*
       Check basic C declarations and variable usage.
    */

    const declaredVariables = new Set();

    lines.forEach(lineText => {

        const line = cleanCodeLine(lineText);

        const declaration =
            /\b(int|float|double|char|long|short)\s+([a-zA-Z_][a-zA-Z0-9_]*)/g;

        let match;

        while ((match = declaration.exec(line)) !== null) {

            declaredVariables.add(match[2]);

        }

    });


    /*
       Find common variables used in scanf.
    */

    lines.forEach((lineText, index) => {

        const match =
            /scanf\s*\([^,]+,\s*&([a-zA-Z_][a-zA-Z0-9_]*)/.exec(lineText);

        if (match) {

            const variable = match[1];

            if (!declaredVariables.has(variable)) {

                errors.push({

                    line: index + 1,

                    message: `Variable '${variable}' is used in scanf() but may not be declared.`,

                    fix: `Declare it first, for example: int ${variable};`

                });
            }

        }

    });


    /*
       Special detection:
       sum = a + b
       where b is not declared.
    */

    lines.forEach((lineText, index) => {

        const match =
            /\b([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*([a-zA-Z_][a-zA-Z0-9_]*)\s*\+\s*([a-zA-Z_][a-zA-Z0-9_]*)/.exec(lineText);

        if (match) {

            const variables = [
                match[1],
                match[2],
                match[3]
            ];

            variables.forEach(variable => {

                if (
                    !declaredVariables.has(variable) &&
                    !["sum"].includes(variable)
                ) {

                    warnings.push({

                        line: index + 1,

                        message: `Variable '${variable}' may not have been declared.`,

                        fix: `Declare '${variable}' before using it.`

                    });

                }

            });

        }

    });


    /*
       Duplicate error removal.
    */

    return removeDuplicates(errors, warnings);
}


/* =========================================================
   C++ ANALYZER
   ========================================================= */

function analyzeCpp(code) {

    const errors = [];
    const warnings = [];

    errors.push(...checkBrackets(code));
    errors.push(...checkSemicolons(code, "C++"));


    const lines = code.split("\n");

    lines.forEach((lineText, index) => {

        const line = lineText.trim();

        if (!line) return;


        if (
            line.includes("cout") &&
            !line.endsWith(";") &&
            !line.endsWith("{")
        ) {

            errors.push({

                line: index + 1,

                message: "cout statement may be missing ';'.",

                fix: "Add ';' at the end of the cout statement."

            });
        }


        if (
            line.includes("cin") &&
            !line.endsWith(";") &&
            !line.endsWith("{")
        ) {

            errors.push({

                line: index + 1,

                message: "cin statement may be missing ';'.",

                fix: "Add ';' at the end of the cin statement."

            });
        }


        if (
            line.includes("using namespace std") &&
            !line.endsWith(";")
        ) {

            errors.push({

                line: index + 1,

                message: "Missing semicolon after using namespace std.",

                fix: "Use: using namespace std;"

            });
        }

    });


    return removeDuplicates(errors, warnings);
}


/* =========================================================
   JAVA ANALYZER
   ========================================================= */

function analyzeJava(code) {

    const errors = [];
    const warnings = [];

    errors.push(...checkBrackets(code));
    errors.push(...checkSemicolons(code, "Java"));


    const lines = code.split("\n");

    lines.forEach((lineText, index) => {

        const line = lineText.trim();

        if (!line) return;


        if (
            line.includes("System.out.println") &&
            !line.endsWith(";")
        ) {

            errors.push({

                line: index + 1,

                message: "System.out.println() is missing ';'.",

                fix: "Add ';' at the end of the statement."

            });
        }


        if (
            line.startsWith("import ") &&
            !line.endsWith(";")
        ) {

            errors.push({

                line: index + 1,

                message: "Java import statement is missing ';'.",

                fix: "Add ';' at the end of the import statement."

            });
        }

    });


    return removeDuplicates(errors, warnings);
}


/* =========================================================
   JAVASCRIPT ANALYZER
   ========================================================= */

function analyzeJavaScript(code) {

    const errors = [];
    const warnings = [];

    errors.push(...checkBrackets(code));

    const lines = code.split("\n");

    lines.forEach((lineText, index) => {

        const line = lineText.trim();

        if (!line) return;


        /*
           JavaScript does not strictly require semicolons,
           so we report them as warnings instead of errors.
        */

        if (
            /^(let|const|var)\s+/.test(line) &&
            !line.endsWith(";") &&
            !line.endsWith("{")
        ) {

            warnings.push({

                line: index + 1,

                message: "Semicolon may be missing.",

                fix: "Recommended: add ';' at the end."

            });
        }


        if (
            line.startsWith("console.log") &&
            !line.endsWith(";")
        ) {

            warnings.push({

                line: index + 1,

                message: "console.log() has no semicolon.",

                fix: "Recommended: add ';'."

            });
        }


        /*
           Detect console.log typo.
        */

        if (line.includes("console.log(") && !line.includes(")")) {

            errors.push({

                line: index + 1,

                message: "console.log() appears to have a missing ')'.",

                fix: "Check the closing parenthesis."

            });
        }

    });


    return removeDuplicates(errors, warnings);
}


/* =========================================================
   PYTHON ANALYZER
   ========================================================= */

function analyzePython(code) {

    const errors = [];
    const warnings = [];

    const lines = code.split("\n");


    lines.forEach((lineText, index) => {

        const line = lineText.trim();

        if (!line) return;


        /*
           Detect print( without closing ).
        */

        if (
            line.includes("print(") &&
            !line.includes(")")
        ) {

            errors.push({

                line: index + 1,

                message: "print() appears to have a missing ')'.",

                fix: "Check the closing parenthesis."

            });
        }


        /*
           Detect common Python colon errors.
        */

        if (
            /^(if|elif|else|for|while|def|class|try|except|finally)\b/.test(line) &&
            !line.endsWith(":")
        ) {

            errors.push({

                line: index + 1,

                message: "Python block may be missing ':'.",

                fix: "Add ':' at the end of the statement."

            });
        }


        /*
           Detect tabs mixed with spaces.
        */

        if (/^\t+ +/.test(lineText)) {

            warnings.push({

                line: index + 1,

                message: "Tabs and spaces appear to be mixed.",

                fix: "Use consistent indentation, preferably 4 spaces."

            });
        }

    });


    /*
       Python indentation check.

       This is intentionally basic because a full Python
       parser is not available in a browser-only application.
    */

    for (let i = 0; i < lines.length - 1; i++) {

        const current = lines[i];

        const next = lines[i + 1];

        if (
            /:\s*$/.test(current.trim()) &&
            next.trim() !== "" &&
            !/^\s+/.test(next)
        ) {

            warnings.push({

                line: i + 2,

                message: "The next line may need indentation.",

                fix: "Indent the code inside the block."

            });
        }
    }


    return removeDuplicates(errors, warnings);
}


/* =========================================================
   REMOVE DUPLICATE RESULTS
   ========================================================= */

function removeDuplicates(errors, warnings) {

    const uniqueErrors = [];

    const errorKeys = new Set();

    errors.forEach(error => {

        const key =
            `${error.line}-${error.message}`;

        if (!errorKeys.has(key)) {

            errorKeys.add(key);

            uniqueErrors.push(error);
        }

    });


    const uniqueWarnings = [];

    const warningKeys = new Set();

    warnings.forEach(warning => {

        const key =
            `${warning.line}-${warning.message}`;

        if (!warningKeys.has(key)) {

            warningKeys.add(key);

            uniqueWarnings.push(warning);
        }

    });


    return {
        errors: uniqueErrors,
        warnings: uniqueWarnings,
        checks: uniqueErrors.length + uniqueWarnings.length + 5
    };
}


/* =========================================================
   DISPLAY RESULTS
   ========================================================= */

function displayResults(result, lang, code) {

    const errors = result.errors;
    const warnings = result.warnings;


    /* COUNTERS */

    errorCount.textContent = errors.length;

    warningCount.textContent = warnings.length;

    successCount.textContent =
        errors.length === 0
            ? result.checks
            : Math.max(0, result.checks - errors.length);


    /* ================= ERRORS ================= */

    errorsBox.innerHTML = "";

    if (errors.length === 0 && warnings.length === 0) {

        errorsBox.innerHTML = `
            <p class="success-message">
                ✅ No obvious errors found by the mentor.
            </p>
        `;

    }

    else {

        errors.forEach(error => {

            errorsBox.innerHTML += `

                <div class="error-item">

                    <div class="error-line">
                        Error — Line ${error.line}
                    </div>

                    <div class="error-message">
                        ${escapeHTML(error.message)}
                    </div>

                    <div class="code-fix">
                        ${escapeHTML(error.fix)}
                    </div>

                </div>

            `;

        });


        warnings.forEach(warning => {

            errorsBox.innerHTML += `

                <div class="warning-item">

                    <div class="warning-line">
                        ⚠ Warning — Line ${warning.line}
                    </div>

                    <div class="error-message">
                        ${escapeHTML(warning.message)}
                    </div>

                    <div class="code-fix">
                        ${escapeHTML(warning.fix)}
                    </div>

                </div>

            `;

        });

    }


    /* ================= EXPLANATION ================= */

    explanationBox.innerHTML =
        generateExplanation(errors, warnings, lang, code);


    /* ================= FIX ================= */

    fixBox.innerHTML =
        generateFix(errors, warnings);


    /* ================= CONCEPT ================= */

    conceptBox.innerHTML =
        generateConcept(errors, lang);

}


/* =========================================================
   EXPLANATION GENERATOR
   ========================================================= */

function generateExplanation(errors, warnings, lang, code) {

    if (errors.length === 0 && warnings.length === 0) {

        return `
            <p>
                🎉 The ${lang} code passed the beginner-level
                checks performed by AI Coding Mentor.
            </p>

            <p style="margin-top:8px;">
                This does not guarantee that the program is
                completely correct. Logical and runtime errors
                may still exist.
            </p>
        `;
    }


    let html = `<p>Found ${errors.length} error(s) and ${warnings.length} warning(s).</p>`;


    if (errors.some(e => e.message.includes("semicolon"))) {

        html += `
            <p style="margin-top:8px;">
                A semicolon is used to mark the end of many
                statements in C, C++, Java and JavaScript.
            </p>
        `;
    }


    if (errors.some(e => e.message.includes("scanf"))) {

        html += `
            <p style="margin-top:8px;">
                The scanf() function requires the address of
                a variable when storing input, which is why
                the '&' operator is commonly used.
            </p>
        `;
    }


    if (errors.some(e => e.message.includes("Bracket"))) {

        html += `
            <p style="margin-top:8px;">
                Brackets must be properly opened and closed.
                Every opening bracket needs a matching closing
                bracket.
            </p>
        `;
    }


    return html;
}


/* =========================================================
   FIX GENERATOR
   ========================================================= */

function generateFix(errors, warnings) {

    if (errors.length === 0 && warnings.length === 0) {

        return `
            <p class="success-message">
                ✅ No fixes are currently required.
            </p>
        `;
    }


    let html = "";


    errors.slice(0, 5).forEach((error, index) => {

        html += `

            <div style="margin-bottom:12px;">

                <p>
                    <strong>
                        Fix ${index + 1} — Line ${error.line}
                    </strong>
                </p>

                <div class="code-fix">
                    ${escapeHTML(error.fix)}
                </div>

            </div>

        `;

    });


    if (warnings.length > 0) {

        html += `

            <p style="margin-top:10px;">
                💡 Also review the ${warnings.length}
                warning(s) shown above.
            </p>

        `;

    }


    return html;
}


/* =========================================================
   CONCEPT GENERATOR
   ========================================================= */

function generateConcept(errors, lang) {

    if (errors.length === 0) {

        const concepts = {

            C: "C fundamentals, variables, functions, input/output and program structure.",

            "C++": "C++ fundamentals, streams, variables, functions and object-oriented programming.",

            Java: "Java syntax, classes, methods, variables and object-oriented programming.",

            JavaScript: "JavaScript variables, functions, expressions and browser programming.",

            Python: "Python syntax, indentation, variables, functions and control flow."

        };

        return `
            <p>
                📚 ${concepts[lang]}
            </p>
        `;
    }


    if (
        errors.some(e =>
            e.message.toLowerCase().includes("semicolon")
        )
    ) {

        return `
            <p>
                <strong>Concept: Statement termination</strong>
            </p>

            <p style="margin-top:8px;">
                In languages such as C, C++ and Java,
                many statements end with a semicolon (;).
            </p>
        `;
    }


    if (
        errors.some(e =>
            e.message.toLowerCase().includes("scanf")
        )
    ) {

        return `
            <p>
                <strong>Concept: Pointers and addresses</strong>
            </p>

            <p style="margin-top:8px;">
                In C, scanf() normally receives the address
                of a variable so that it can store the input
                value there.
            </p>
        `;
    }


    if (
        errors.some(e =>
            e.message.toLowerCase().includes("bracket")
        )
    ) {

        return `
            <p>
                <strong>Concept: Syntax and brackets</strong>
            </p>

            <p style="margin-top:8px;">
                Programming languages use brackets to define
                expressions, blocks and function calls.
                Matching them correctly is essential.
            </p>
        `;
    }


    return `
        <p>
            <strong>Concept: Syntax debugging</strong>
        </p>

        <p style="margin-top:8px;">
            Syntax errors happen when code does not follow
            the rules of the programming language.
        </p>
    `;
}


/* =========================================================
   ESCAPE HTML
   ========================================================= */

function escapeHTML(value) {

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}


/* =========================================================
   CLEAR BUTTON
   ========================================================= */

clearBtn.addEventListener("click", () => {

    codeEditor.value = "";

    errorsBox.innerHTML = `
        <p class="empty-message">
            No analysis yet.
        </p>
    `;

    explanationBox.innerHTML = `
        <p>
            Your code explanation will appear here.
        </p>
    `;

    fixBox.innerHTML = `
        <p>
            AI suggestions will appear here.
        </p>
    `;

    conceptBox.innerHTML = `
        <p>
            Programming concepts will appear here.
        </p>
    `;

    errorCount.textContent = "0";
    warningCount.textContent = "0";
    successCount.textContent = "0";

    updateLineCount();

});


/* =========================================================
   EXAMPLE BUTTON
   ========================================================= */

exampleBtn.addEventListener("click", () => {

    const lang = language.value;

    codeEditor.value = examples[lang];

    updateLineCount();

    /*
       Automatically analyze the example.
    */

    analyzeCode();

});


/* =========================================================
   INITIAL SETUP
   ========================================================= */

loadPlaceholder();

updateLineCount();