window.sandboxEngine = (function() {
    function simulatePython(code) {
        let output = [];
        const lines = code.split('\n');
        let variables = {};
        
        try {
            for (let line of lines) {
                line = line.trim();
                if (!line || line.startsWith('#')) continue;
                
                // Print simulation
                if (line.startsWith('print(') && line.endsWith(')')) {
                    let content = line.substring(6, line.length - 1).trim();
                    if ((content.startsWith('"') && content.endsWith('"')) || (content.startsWith("'") && content.endsWith("'"))) {
                        output.push(content.substring(1, content.length - 1));
                    } else if (variables[content] !== undefined) {
                        output.push(variables[content]);
                    } else {
                        output.push(content);
                    }
                }
                // Simple assignment
                else if (line.includes('=')) {
                    let parts = line.split('=');
                    let varName = parts[0].trim();
                    let val = parts[1].trim();
                    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
                        variables[varName] = val.substring(1, val.length - 1);
                    } else if (!isNaN(val)) {
                        variables[varName] = Number(val);
                    } else {
                        variables[varName] = val;
                    }
                }
                else {
                    output.push(`[Output]: Executed statement: ${line}`);
                }
            }
            return { success: true, output: output.join('\n') || 'Program finished with 0 errors.' };
        } catch(e) {
            return { success: false, error: 'SyntaxError: ' + e.message };
        }
    }

    function simulateSQL(code) {
        const uCode = code.toUpperCase();
        if (uCode.includes('SELECT')) {
            return { 
                success: true, 
                output: 'id | student_name     | course           | status\n-------------------------------------------------\n 1 | Sajith Fernando   | A/L 2026 Python  | Active\n 2 | Kasun Perera      | A/L 2026 Python  | Active\n 3 | Nimali Karunaratne| O/L Grade 11     | Active\n(3 rows returned in 0.002s)' 
            };
        }
        if (uCode.includes('INSERT')) return { success: true, output: 'Query OK, 1 row affected (0.01 sec)' };
        if (uCode.includes('UPDATE')) return { success: true, output: 'Query OK, 1 row updated (0.01 sec)' };
        if (uCode.includes('DELETE')) return { success: true, output: 'Query OK, 1 row deleted (0.01 sec)' };
        return { success: true, output: 'SQL Query executed successfully.' };
    }

    const snippets = {
        python: 'print("Hello Apex ICT Academy!")\nfor i in range(1, 6):\n    print("Count:", i)',
        sql: 'SELECT student_name, course, status\nFROM students\nWHERE status = "Active";',
        html: '<h1>Hello Web!</h1>\n<p>Apex ICT Academy</p>',
        logic: 'A = 1\nB = 0\nOutput (A AND B) = 0'
    };

    return {
        runCode: function(code, language) {
            if (!code) return { success: false, error: 'No code provided.' };
            
            if (language === 'python') {
                return simulatePython(code);
            } else if (language === 'sql') {
                return simulateSQL(code);
            } else if (language === 'html') {
                return { success: true, output: 'HTML Code rendered successfully in sandbox view.' };
            } else if (language === 'logic') {
                return { success: true, output: 'Logic Gate Truth Table:\nInput A: 1, Input B: 0 -> AND: 0 | OR: 1 | XOR: 1 | NAND: 1' };
            }
            return simulatePython(code);
        },
        getSnippets: () => snippets,
        loadSnippet: (type) => snippets[type] || '',
        clearConsole: () => ''
    };
})();
