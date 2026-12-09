package Goo.Widgets

import Goo
import System
import System.Collections.Generic

internal data struct FuzzyMatchResult {
    internal var Score int32
    internal var Ranges[]TextRange
}

internal data struct FuzzyMatchItem[T] {
    internal var Item T
    internal var Match FuzzyMatchResult
    internal var Order int32
}

internal shared class FuzzyMatch {
    internal func Match(query string, text string, highlights bool = false) FuzzyMatchResult? {
        if query.Length == 0 {
            return FuzzyMatchResult{Ranges: Array.Empty[TextRange]()}
        }
        if query.Length > text.Length {
            return nil
        }
        let contiguous = text.IndexOf(query, StringComparison.OrdinalIgnoreCase)
        if contiguous >= 0 {
            let score = text.Length == query.Length ? 100000 : (contiguous == 0 ? 50000 : 25000)
            return FuzzyMatchResult{
                Score: score,
                Ranges: highlights ? []TextRange{TextRange{Start: contiguous, Length: query.Length}} : Array.Empty[
                    TextRange
                ](),
            }
        }
        let ranges List[TextRange]? = highlights ? List[TextRange]() : nil
        var position = 0
        var score = 0
        var start = -1
        var end = -1
        for letter in 0 ... query.Length {
            var index = position
            while index < text.Length && String.Compare(
                text,
                index,
                query,
                letter,
                1,
                StringComparison.OrdinalIgnoreCase
            ) != 0 {
                index++
            }
            if index == text.Length {
                return nil
            }
            if index == end {
                score += 20
            } else {
                if start >= 0 {
                    ranges?.Add(TextRange{Start: start, Length: end - start})
                }
                start = index
            }
            if index == 0 || !Char.IsLetterOrDigit(text[index - 1]) {
                score += 10
            }
            score -= index - position
            end = index + 1
            position = end
        }
        ranges?.Add(TextRange{Start: start, Length: end - start})
        return FuzzyMatchResult{Score: score, Ranges: ranges?.ToArray() ?? Array.Empty[TextRange]()}
    }

    internal func Rank[T](items IReadOnlyList[T], query string, textForItem(T) -> string)[]FuzzyMatchItem[T] {
        let matches = List[FuzzyMatchItem[T]]()
        for index in 0 ... items.Count {
            if let found = Match(query, textForItem(items[index]), false) {
                matches.Add(FuzzyMatchItem[T]{Item: items[index], Match: found, Order: index})
            }
        }
        matches.Sort(
            (a FuzzyMatchItem[T], b FuzzyMatchItem[T]) -> {
                let byScore = b.Match.Score.CompareTo(a.Match.Score)
                return byScore == 0 ? a.Order.CompareTo(b.Order) : byScore
            }
        )
        return matches.ToArray()
    }
}
