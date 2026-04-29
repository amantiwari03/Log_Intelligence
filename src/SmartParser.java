
import java.io.BufferedReader;
import java.io.BufferedWriter;
import java.io.FileReader;
import java.io.FileWriter;
import java.util.regex.Matcher;
import java.util.regex.Pattern;




public class SmartParser{
    public static void main(String[] args) throws Exception{
        BufferedReader reader = new BufferedReader(new FileReader("data/test.json"));
        BufferedWriter writer = new BufferedWriter(new FileWriter("data/parsed_logs.csv"));
        writer.write("timestamp,level,service,message");
        writer.newLine();

        String line;
        while((line = reader.readLine()) != null){
            String timestamp = extractTimestamp(line);
            String level = extractLevel(line).toUpperCase();
            String service = extractService(line);

            String message = extractMessage(line);

      // Prevent CSV issues
             message = message.replace(",", " ");

           writer.write(timestamp + "," + level + "," + service + "," + message);
           writer.newLine();
         }

           reader.close();
           writer.close();

           System.out.println("Done!");
        }


    public static String extractTimestamp(String line){
        Pattern p = Pattern.compile("\\d{4}-\\d{2}-\\d{2}[\\sT,]\\d{2}:\\d{2}:\\d{2}");   // d is digits from 0-9, d{4} means 4 digits in a row like 2026, \s is space and T is used in iso 
        Matcher m = p.matcher(line);
        if(m.find()) return m.group();

        return "UNKNOWN";

    }

    public static String extractLevel(String line){
        Pattern p = Pattern.compile("(?i)INFO|WARN|ERROR|DEBUG|FATAL|WARNING"); // ?i to make it case insensi
        Matcher m = p.matcher(line);
        if(m.find()) return m.group();

        return "UNKNOWN";
    }

    public static String extractService(String line){
         Pattern jsonPattern = Pattern.compile("\"service\":\\s*\"([^\"]+)\"");
         Matcher jsonMatcher = jsonPattern.matcher(line);
         if (jsonMatcher.find()) return jsonMatcher.group(1);

        Pattern p = Pattern.compile("\\[([^\\]]+)\\]"); // \[ → find an opening bracket [, ([^\]]+) → capture everything that is NOT a closing bracket ], \] → find a closing bracket ]
        Matcher m = p.matcher(line);
        if(m.find()) return m.group(1);

        return "UNKNOWN";
    }

    public static String extractMessage(String line){
        
        Pattern jsonPattern = Pattern.compile("\"message\":\\s*\"([^\"]+)\"");
        Matcher jsonMatcher = jsonPattern.matcher(line);
        if (jsonMatcher.find()) return jsonMatcher.group(1);


    // If line has brackets, message is everything after the last ]
    int bracketEnd = line.lastIndexOf("]");
    if (bracketEnd != -1 && bracketEnd + 2 < line.length()) {
        return line.substring(bracketEnd + 2).trim();
    }

    // Otherwise find the level and take everything after it
    Pattern p = Pattern.compile("(?i)(INFO|WARN|ERROR|DEBUG|FATAL|WARNING)");
    Matcher m = p.matcher(line);
    if (m.find()) {
        return line.substring(m.end()).trim();
    }

    // If nothing found return the whole line
    return line.trim();
}
}

    
