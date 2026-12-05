import 'package:flutter/material.dart';

/// A secure, lightweight Markdown text renderer for MedBot chat bubbles.
///
/// Supports:
/// - Headings: `# Heading 1`, `## Heading 2`, `### Heading 3`
/// - Bold text: `**bold**` and `__bold__`
/// - Italic text: `*italic*` and `_italic_`
/// - Code snippets: `` `code` ``
/// - Bullet lists: `* item`, `- item`, `• item`
/// - Numbered lists: `1. item`, `2. item`
/// - Paragraphs and line spacing
///
/// Safety: Does not evaluate unsafe HTML or auto-navigate untrusted links.
class FormattedChatBubbleText extends StatelessWidget {
  final String text;
  final TextStyle baseStyle;
  final bool isUser;

  const FormattedChatBubbleText({
    super.key,
    required this.text,
    required this.baseStyle,
    this.isUser = false,
  });

  @override
  Widget build(BuildContext context) {
    if (isUser || text.trim().isEmpty) {
      return SelectableText(
        text,
        style: baseStyle,
      );
    }

    final blocks = _parseBlocks(text);

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      mainAxisSize: MainAxisSize.min,
      children: blocks.map((block) => _buildBlockWidget(block, context)).toList(),
    );
  }

  List<_MarkdownBlock> _parseBlocks(String raw) {
    final lines = raw.split('\n');
    final blocks = <_MarkdownBlock>[];

    for (var i = 0; i < lines.length; i++) {
      final line = lines[i];
      final trimmed = line.trim();

      if (trimmed.isEmpty) {
        // Space between paragraphs
        blocks.add(const _MarkdownBlock(type: _BlockType.empty, content: ''));
        continue;
      }

      // 1. Headings (###, ##, #)
      if (trimmed.startsWith('### ')) {
        blocks.add(_MarkdownBlock(type: _BlockType.h3, content: trimmed.substring(4).trim()));
        continue;
      }
      if (trimmed.startsWith('## ')) {
        blocks.add(_MarkdownBlock(type: _BlockType.h2, content: trimmed.substring(3).trim()));
        continue;
      }
      if (trimmed.startsWith('# ')) {
        blocks.add(_MarkdownBlock(type: _BlockType.h1, content: trimmed.substring(2).trim()));
        continue;
      }

      // 2. Bullet lists (*, -, +, •)
      final bulletMatch = RegExp(r'^(\*|-|\+|•)\s+(.*)$').firstMatch(trimmed);
      if (bulletMatch != null) {
        blocks.add(_MarkdownBlock(
          type: _BlockType.bullet,
          content: bulletMatch.group(2) ?? '',
        ));
        continue;
      }

      // 3. Numbered lists (1. , 2. )
      final numberMatch = RegExp(r'^(\d+)\.\s+(.*)$').firstMatch(trimmed);
      if (numberMatch != null) {
        blocks.add(_MarkdownBlock(
          type: _BlockType.numbered,
          content: numberMatch.group(2) ?? '',
          prefix: '${numberMatch.group(1)}.',
        ));
        continue;
      }

      // 4. Standard text line
      blocks.add(_MarkdownBlock(type: _BlockType.paragraph, content: trimmed));
    }

    return blocks;
  }

  Widget _buildBlockWidget(_MarkdownBlock block, BuildContext context) {
    final textColor = baseStyle.color ?? Colors.black87;

    switch (block.type) {
      case _BlockType.empty:
        return const SizedBox(height: 6);

      case _BlockType.h1:
        return Padding(
          padding: const EdgeInsets.only(top: 8, bottom: 4),
          child: SelectableText.rich(
            TextSpan(
              children: parseInlineSpans(
                block.content,
                baseStyle.copyWith(
                  fontSize: (baseStyle.fontSize ?? 14) + 2.5,
                  fontWeight: FontWeight.bold,
                  color: textColor,
                ),
              ),
            ),
          ),
        );

      case _BlockType.h2:
        return Padding(
          padding: const EdgeInsets.only(top: 6, bottom: 3),
          child: SelectableText.rich(
            TextSpan(
              children: parseInlineSpans(
                block.content,
                baseStyle.copyWith(
                  fontSize: (baseStyle.fontSize ?? 14) + 1.5,
                  fontWeight: FontWeight.bold,
                  color: textColor,
                ),
              ),
            ),
          ),
        );

      case _BlockType.h3:
        return Padding(
          padding: const EdgeInsets.only(top: 5, bottom: 2),
          child: SelectableText.rich(
            TextSpan(
              children: parseInlineSpans(
                block.content,
                baseStyle.copyWith(
                  fontSize: (baseStyle.fontSize ?? 14) + 0.5,
                  fontWeight: FontWeight.bold,
                  color: textColor,
                ),
              ),
            ),
          ),
        );

      case _BlockType.bullet:
        return Padding(
          padding: const EdgeInsets.only(top: 2, bottom: 2, left: 4),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                '• ',
                style: baseStyle.copyWith(
                  fontWeight: FontWeight.bold,
                  color: textColor,
                ),
              ),
              Expanded(
                child: SelectableText.rich(
                  TextSpan(
                    children: parseInlineSpans(block.content, baseStyle),
                  ),
                ),
              ),
            ],
          ),
        );

      case _BlockType.numbered:
        return Padding(
          padding: const EdgeInsets.only(top: 2, bottom: 2, left: 4),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              SizedBox(
                width: 22,
                child: Text(
                  block.prefix ?? '1.',
                  style: baseStyle.copyWith(
                    fontWeight: FontWeight.bold,
                    color: textColor,
                  ),
                ),
              ),
              Expanded(
                child: SelectableText.rich(
                  TextSpan(
                    children: parseInlineSpans(block.content, baseStyle),
                  ),
                ),
              ),
            ],
          ),
        );

      case _BlockType.paragraph:
        return Padding(
          padding: const EdgeInsets.only(top: 1, bottom: 1),
          child: SelectableText.rich(
            TextSpan(
              children: parseInlineSpans(block.content, baseStyle),
            ),
          ),
        );
    }
  }

  /// Parses inline markdown syntax: **bold**, __bold__, `code`, *italic*, _italic_
  static List<InlineSpan> parseInlineSpans(String text, TextStyle style) {
    final spans = <InlineSpan>[];
    // Pattern captures:
    // Group 2: **bold**
    // Group 3: __bold__
    // Group 4: `code`
    // Group 5: *italic*
    // Group 6: _italic_
    final regex = RegExp(r'(\*\*(.*?)\*\*|__(.*?)__|`([^`]+)`|\*(.*?)\*|_(.*?)_)');
    int currentIndex = 0;

    for (final match in regex.allMatches(text)) {
      if (match.start > currentIndex) {
        spans.add(TextSpan(
          text: text.substring(currentIndex, match.start),
          style: style,
        ));
      }

      if (match.group(2) != null) {
        // **bold**
        spans.add(TextSpan(
          text: match.group(2),
          style: style.copyWith(fontWeight: FontWeight.bold),
        ));
      } else if (match.group(3) != null) {
        // __bold__
        spans.add(TextSpan(
          text: match.group(3),
          style: style.copyWith(fontWeight: FontWeight.bold),
        ));
      } else if (match.group(4) != null) {
        // `code`
        spans.add(TextSpan(
          text: match.group(4),
          style: style.copyWith(
            fontFamily: 'monospace',
            backgroundColor: (style.color ?? Colors.black54).withValues(alpha: 0.1),
          ),
        ));
      } else if (match.group(5) != null) {
        // *italic*
        spans.add(TextSpan(
          text: match.group(5),
          style: style.copyWith(fontStyle: FontStyle.italic),
        ));
      } else if (match.group(6) != null) {
        // _italic_
        spans.add(TextSpan(
          text: match.group(6),
          style: style.copyWith(fontStyle: FontStyle.italic),
        ));
      }

      currentIndex = match.end;
    }

    if (currentIndex < text.length) {
      spans.add(TextSpan(
        text: text.substring(currentIndex),
        style: style,
      ));
    }

    return spans;
  }
}

enum _BlockType {
  h1,
  h2,
  h3,
  bullet,
  numbered,
  paragraph,
  empty,
}

class _MarkdownBlock {
  final _BlockType type;
  final String content;
  final String? prefix;

  const _MarkdownBlock({
    required this.type,
    required this.content,
    this.prefix,
  });
}
