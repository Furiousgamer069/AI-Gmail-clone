export const mockThreads = [
    {
        id: "thread_1",
        subject: "Project Update: Q4 Goals",
        snippet: "Hi team, attached are the Q4 goals...",
        date: "10:30 AM",
        from: "Sarah Jenkins",
        unread: true,
        category: "primary",
        summary: {
            text: ["Q4 goals attached", "Review needed by Friday"],
            actionItems: ["Review deck", "Send feedback"],
        },
        folder: "inbox"
    },
    {
        id: "thread_2",
        subject: "Invoice #1023",
        snippet: "Your invoice for October is ready...",
        date: "Yesterday",
        from: "AWS Billing",
        unread: false,
        category: "updates",
        summary: {
            text: ["Invoice #1023 ready", "Amount: $45.00"],
            actionItems: ["Pay by Oct 30"],
        },
        folder: "inbox"
    },
    {
        id: "thread_3",
        subject: "Weekend Plans",
        snippet: "Hey, are you free this Saturday?",
        date: "Oct 24",
        from: "Alex Smith",
        unread: false,
        category: "social",
        summary: {
            text: ["Alex asking about Saturday"],
            actionItems: ["Reply to Alex"],
        },
        folder: "inbox"
    }
];

export const mockMessages = {
    "thread_1": [
        {
            id: "msg_1",
            from: "Sarah Jenkins",
            to: ["me"],
            date: "10:30 AM",
            body: "<p>Hi team,</p><p>Attached are the <strong>Q4 goals</strong>. Please review them by Friday.</p><p>Thanks,<br>Sarah</p>"
        }
    ],
    "thread_2": [
        {
            id: "msg_2",
            from: "AWS Billing",
            to: ["me"],
            date: "Yesterday",
            body: "<p>Hello,</p><p>Your invoice for October is ready. Total: $45.00.</p>"
        }
    ],
    "thread_3": [
        {
            id: "msg_3",
            from: "Alex Smith",
            to: ["me"],
            date: "Oct 24",
            body: "<p>Hey, are you free this Saturday? We were thinking of hiking.</p>"
        }
    ]
};
