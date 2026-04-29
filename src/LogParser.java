import java.io.*;

public class LogParser {

    public static void main(String[] args) throws Exception {

        BufferedReader reader = new BufferedReader(new FileReader("data/app.log"));
        BufferedWriter writer = new BufferedWriter(new FileWriter("data/parsed_logs.csv"));

        // Clean lowercase headers, no spaces
        writer.write("timestamp,level,service,message");
        writer.newLine();

        String line;

        while ((line = reader.readLine()) != null) {

            String timestamp = line.substring(0, 19);
            String level     = line.substring(20, 25).trim();
            String service   = line.substring(line.indexOf("[") + 1, line.indexOf("]"));
            String message   = line.substring(line.indexOf("]") + 2);

            writer.write(timestamp + "," + level + "," + service + "," + message);
            writer.newLine();
        }

        reader.close();
        writer.close();

        System.out.println("Done! Check data/parsed_logs.csv");
    }
}