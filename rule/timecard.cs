// The time card rule in C#. The rule is written in plain words in examples.txt.
// Run it: dotnet run timecard.cs < examples.txt
// It prints the text back with every "=" line worked out again.

using System.Globalization;

var text = Console.In.ReadToEnd().TrimEnd('\n');
Console.Write(string.Join("\n\n", text.Split("\n\n").Select(Recompute)) + "\n");

static string Recompute(string block)
{
    var lines = block.Split('\n');
    var punches =
        from line in lines
        where line.StartsWith("in ") || line.StartsWith("out ")
        let part = line.Split(' ', 2)
        select new Punch(part[0] == "in" ? Kind.In : Kind.Out,
            DateTime.ParseExact(part[1].Trim(), "yyyy-MM-dd HH:mm", CultureInfo.InvariantCulture));
    var answers = Rule.TimeCard(punches).Select(entry => $"= {entry.Key:yyyy-MM-dd} {entry.Value}");
    return string.Join("\n", lines.Where(line => !line.StartsWith('=')).Concat(answers));
}

enum Kind { Out, In } // in this order, so that a tie puts the time-out first

record Punch(Kind Kind, DateTime At);

record Moment(DateTime At, DateOnly WorkDay);

class WorkDay
{
    public TimeSpan Worked;
    public bool NoTimeIn, NoTimeOut;

    public override string ToString() =>
        $"{(int)Worked.TotalHours}h{Worked.Minutes:00}{(NoTimeIn ? ", no time-in" : "")}{(NoTimeOut ? ", no time-out" : "")}";
}

static class Rule
{
    static readonly TimeSpan SamePress = TimeSpan.FromMinutes(5);
    static readonly TimeSpan LongestShift = TimeSpan.FromHours(16);
    static readonly TimeSpan LongestBreak = TimeSpan.FromHours(6);

    /// <summary>Turns raw punches, in any order and with repeats, into one WorkDay per date, oldest first.</summary>
    public static SortedDictionary<DateOnly, WorkDay> TimeCard(IEnumerable<Punch> punches)
    {
        var card = new SortedDictionary<DateOnly, WorkDay>();
        WorkDay Day(DateOnly date) => card.TryGetValue(date, out var day) ? day : card[date] = new WorkDay();

        Moment? started = null; // a time-in still waiting for its time-out
        Moment? ended = null;   // the time-out just before this punch

        foreach (var punch in AsTheyHappened(punches))
        {
            var today = DateOnly.FromDateTime(punch.At);

            if (punch.Kind == Kind.Out && started != null && punch.At - started.At <= LongestShift)
            {
                Day(started.WorkDay).Worked += punch.At - started.At;
                ended = new Moment(punch.At, started.WorkDay);
                started = null;
                continue;
            }

            if (started != null) Day(started.WorkDay).NoTimeOut = true;
            if (punch.Kind == Kind.Out) Day(today).NoTimeIn = true;
            var sameDay = ended != null && punch.At - ended.At <= LongestBreak;
            started = punch.Kind == Kind.In ? new Moment(punch.At, sameDay ? ended!.WorkDay : today) : null;
            ended = null;
        }
        if (started != null) Day(started.WorkDay).NoTimeOut = true;
        return card;
    }

    /// <summary>Sorted by the time on the punch, repeated presses dropped. In a tie the time-out comes first.</summary>
    static IEnumerable<Punch> AsTheyHappened(IEnumerable<Punch> punches)
    {
        Punch? before = null;
        foreach (var punch in punches.OrderBy(p => p.At).ThenBy(p => p.Kind))
        {
            if (before == null || before.Kind != punch.Kind || punch.At - before.At > SamePress) yield return punch;
            before = punch;
        }
    }
}
