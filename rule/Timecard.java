import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.SortedMap;
import java.util.TreeMap;

/**
 * The time card rule in Java. The rule is written in plain words in examples.txt.
 *
 * <p>Run it: java Timecard.java &lt; examples.txt
 * It prints the text back with every "=" line worked out again.
 */
public class Timecard {
    static final long SAME_PRESS = 5;
    static final long LONGEST_SHIFT = 16 * 60;
    static final long LONGEST_BREAK = 6 * 60;

    enum Kind { OUT, IN } // in this order, so that a tie puts the time-out first

    record Punch(Kind kind, LocalDateTime at) {}

    record Moment(LocalDateTime at, LocalDate workDay) {}

    static class WorkDay {
        long minutes;
        boolean noTimeIn;
        boolean noTimeOut;
    }

    /** Turns raw punches, in any order and with repeats, into one WorkDay per date, oldest first. */
    static SortedMap<LocalDate, WorkDay> timeCard(List<Punch> punches) {
        var card = new TreeMap<LocalDate, WorkDay>();
        Moment started = null; // a time-in still waiting for its time-out
        Moment ended = null; // the time-out just before this punch

        for (Punch punch : asTheyHappened(punches)) {
            LocalDate today = punch.at().toLocalDate();

            if (punch.kind() == Kind.OUT && started != null && minutes(started.at(), punch.at()) <= LONGEST_SHIFT) {
                day(card, started.workDay()).minutes += minutes(started.at(), punch.at());
                ended = new Moment(punch.at(), started.workDay());
                started = null;
                continue;
            }

            if (started != null) day(card, started.workDay()).noTimeOut = true;
            if (punch.kind() == Kind.OUT) day(card, today).noTimeIn = true;
            boolean sameDay = ended != null && minutes(ended.at(), punch.at()) <= LONGEST_BREAK;
            started = punch.kind() == Kind.IN ? new Moment(punch.at(), sameDay ? ended.workDay() : today) : null;
            ended = null;
        }
        if (started != null) day(card, started.workDay()).noTimeOut = true;
        return card;
    }

    /** Sorted by the time on the punch, repeated presses dropped. In a tie the time-out comes first. */
    static List<Punch> asTheyHappened(List<Punch> punches) {
        var kept = new ArrayList<Punch>();
        Punch before = null;
        for (Punch punch : punches.stream().sorted(Comparator.comparing(Punch::at).thenComparing(Punch::kind)).toList()) {
            boolean pressedAgain = before != null && before.kind() == punch.kind()
                    && minutes(before.at(), punch.at()) <= SAME_PRESS;
            if (!pressedAgain) kept.add(punch);
            before = punch;
        }
        return kept;
    }

    static WorkDay day(SortedMap<LocalDate, WorkDay> card, LocalDate date) {
        return card.computeIfAbsent(date, d -> new WorkDay());
    }

    static long minutes(LocalDateTime from, LocalDateTime to) {
        return Duration.between(from, to).toMinutes();
    }

    static String describe(LocalDate date, WorkDay day) {
        return "= %s %dh%02d".formatted(date, day.minutes / 60, day.minutes % 60)
                + (day.noTimeIn ? ", no time-in" : "") + (day.noTimeOut ? ", no time-out" : "");
    }

    static String recompute(String block) {
        var output = new ArrayList<String>();
        var punches = new ArrayList<Punch>();
        for (String line : block.split("\n")) {
            if (!line.startsWith("=")) output.add(line);
            if (line.startsWith("in ") || line.startsWith("out ")) {
                String[] part = line.split(" +");
                punches.add(new Punch(Kind.valueOf(part[0].toUpperCase()), LocalDateTime.parse(part[1] + "T" + part[2])));
            }
        }
        timeCard(punches).forEach((date, day) -> output.add(describe(date, day)));
        return String.join("\n", output);
    }

    public static void main(String[] args) throws Exception {
        String text = new String(System.in.readAllBytes(), StandardCharsets.UTF_8).stripTrailing();
        var blocks = new ArrayList<String>();
        for (String block : text.split("\n\n")) blocks.add(recompute(block));
        System.out.print(String.join("\n\n", blocks) + "\n");
    }
}
